import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { z } from 'zod';
import type { Session } from '@supabase/supabase-js';
import { Icon, type IconName } from '../components/Icon';
import { getLang, t, type TKey } from '../i18n';
import { href } from '../lib/router';
import { platform, portalAuth, PortalError, type PortalActor } from './api';
import { PrivacyLink } from '../legal/PrivacyNotice';

export const ui = (key: string, params?: Record<string,string | number>) => t(('platform.' + key) as TKey, params);
export const number = (n: number) => new Intl.NumberFormat(getLang()).format(n);
export const dateTime = (date: string | number) => new Intl.DateTimeFormat(getLang(), { dateStyle:'medium', timeStyle:'short' }).format(new Date(date));
export const duration = (seconds: number | null) => seconds === null ? ui('unknown') : seconds < 60
  ? ui('seconds',{n:number(seconds)}) : ui('minutes',{n:number(Math.floor(seconds/60))});
export const errorText = (error: unknown) => {
  const kind = error instanceof PortalError ? error.kind : 'network';
  return ui('errors.' + (kind==='rpc_missing' ? 'unavailable' : kind));
};

type State<T> = { key: string; data?: T; error?: string; missingRpc?: boolean };
export function useResource<T>(name: string, schema: z.ZodType<T>, params: Record<string, unknown> = {}, revision = 0, actor: PortalActor = 'adult', enabled = true, identity = '') {
  const encoded = JSON.stringify(params);
  const key = name + ':' + encoded + ':' + actor + ':' + identity;
  const [state,setState] = useState<State<T>>({key});
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    platform(name,schema,JSON.parse(encoded),actor,controller.signal).then(data => {
      if (!controller.signal.aborted) setState({key,data});
    }).catch(error => {
      if (!controller.signal.aborted) setState({key,error:errorText(error),missingRpc:error instanceof PortalError && error.kind==='rpc_missing'});
    });
    return () => controller.abort();
  }, [name,schema,encoded,key,actor,revision,enabled]);
  return enabled && state.key === key ? state : {key};
}

export function useSession(actor: PortalActor) {
  const [session,setSession] = useState<Session | null | undefined>(undefined);
  const [error,setError] = useState('');
  useEffect(() => {
    let disposed = false;
    let cancel: (() => void) | undefined;
    portalAuth.subscribe(actor, value => { if (!disposed) setSession(value); }).then(unsubscribe => {
      if (disposed) unsubscribe(); else cancel = unsubscribe;
    }).catch(cause => { if (!disposed) setError(errorText(cause)); });
    return () => { disposed = true; cancel?.(); };
  }, [actor]);
  return {session,error};
}

export function useAction() {
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState<{ text: string; error: boolean }>();
  const run = async (task: () => Promise<unknown>, success?: string) => {
    setBusy(true); setNotice(undefined);
    try {
      await task();
      if (success) setNotice({text:success,error:false});
    } catch (error) { setNotice({text:errorText(error),error:true}); }
    finally { setBusy(false); }
  };
  const submit = (event: FormEvent, task: () => Promise<unknown>, success?: string) => {
    event.preventDefault();
    void run(task,success);
  };
  return {busy,notice,run,submit};
}

export function Feedback({ notice, error }: { notice?: {text: string; error: boolean}; error?: string }) {
  if (error) return <p className="bt-message bt-error" role="alert">{error}</p>;
  if (!notice) return null;
  return <p className={'bt-message' + (notice.error ? ' bt-error' : '')} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>;
}

export function Request<T>({ resource, children }: { resource: State<T>; children: (data: T) => ReactNode }) {
  if (resource.error) return <Feedback error={resource.error} />;
  if (resource.data !== undefined) return <>{children(resource.data)}</>;
  return <p className="bt-empty" role="status">{ui('loading')}</p>;
}

export function Header({ title, caption, action }: { title: string; caption?: string; action?: ReactNode }) {
  return <header className="bt-header"><div><h1>{title}</h1>{caption && <p>{caption}</p>}</div>{action}</header>;
}

export function Metric({ label, value, icon, accent }: { label: string; value: string | number | null; icon?: IconName; accent?: boolean }) {
  return <div className={'bt-metric' + (accent ? ' bt-metric-accent' : '')}>
    <div>{label}{icon && <Icon name={icon} size={18} />}</div>
    <strong className={value === null ? 'bt-measure-missing' : ''}>{value === null ? ui('unknown') : typeof value === 'number' ? number(value) : value}</strong>
  </div>;
}

export function Panel({ title, children, aside }: { title?: string; children: ReactNode; aside?: ReactNode }) {
  return <section className="bt-panel">{(title || aside) && <header>{title && <h2>{title}</h2>}{aside}</header>}{children}</section>;
}

export function Empty() { return <p className="bt-empty">{ui('empty')}</p>; }

export function Pager({ total, page, size, onPage }: { total: number; page: number; size: number; onPage: (page: number) => void }) {
  if (total <= size && page === 0) return null;
  return <footer className="bt-pager">
    <span>{ui('page',{total,from:Math.min(total,page*size+1),to:Math.min(total,(page+1)*size)})}</span>
    <button type="button" disabled={page===0} onClick={() => onPage(page-1)} className="bt-button bt-secondary">{ui('previous')}</button>
    <button type="button" disabled={(page+1)*size>=total} onClick={() => onPage(page+1)} className="bt-button bt-secondary">{ui('next')}</button>
  </footer>;
}

export function Mark({ status, type }: { status: string; type: 'playerStatus' | 'inviteStatus' }) {
  return <span className={'bt-mark bt-mark-' + status}>{ui(type + '.' + status)}</span>;
}

export type SideLink = { to: string[]; label: string; icon: IconName; current: boolean };
export function Brand() {
  return <a href={href()} className="bt-brand"><span><Icon name="ball" size={22} /></span>{t('app.name')}</a>;
}

export function Workspace({ role, links, children, footer, menu }: { role: string; links: SideLink[]; children: ReactNode; footer?: ReactNode; menu?: ReactNode }) {
  return <div className="bt-workspace">
    <aside className="bt-side">
      <Brand /><p className="bt-role">{role}</p>{menu}
      <nav aria-label={ui('menu')}>
        {links.map(link => <a key={link.label} href={href(...link.to)} aria-current={link.current ? 'page' : undefined}>
          <Icon name={link.icon} size={18} />{link.label}
        </a>)}
      </nav>
      <p className="bt-side-footer"><PrivacyLink platform/></p>
      {footer && <div className="bt-side-footer">{footer}</div>}
    </aside>
    <main className="bt-content">{children}</main>
  </div>;
}
