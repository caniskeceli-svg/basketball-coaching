import { BASKET, MIDLINE_X, PAINT_HALF_WIDTH } from '../court/dimensions';

/**
 * Adam adama savunma kural motorunun bütün ayarları (metre).
 * Değerleri burada değiştirerek savunmanın nasıl yerleştiğini ayarlayabilirsin.
 */
export const MAN_TO_MAN_CONFIG = {
  basket: BASKET,
  /** İki potayı birleştiren hayali çizgi: top tarafı / yardım tarafı ayrımı buna göre. */
  midlineX: MIDLINE_X,
  /** Top bu çizgiye bu kadar yakınsa "ortada" sayılır (iki taraf da top tarafı). */
  middleBand: 1.2,
  /** Top ortadayken bir pas uzakta sayılmak için topa en fazla uzaklık. */
  onePassMaxDist: 7.5,

  /** Topa sahip adam: adamdan potaya doğru bu kadar uzakta dur. */
  onBallDist: 1.0,

  /** Bir pas uzakta (pası kapat): adamdan topa doğru ve potaya doğru kayma. */
  denyBallDist: 1.3,
  denyBasketDist: 0.4,

  /** Yardım tarafı. */
  paintHalfWidth: PAINT_HALF_WIDTH,
  /** Top orta çizgiden bu kadar uzaktaysa (kanat/köşe) yardımcı orta çizgiye kayar; değilse boyalının kenarına. */
  helpWideBallDist: 3.5,
  /** Top–adam çizgisinden potaya doğru (dip çizgiye) ne kadar aşağı insin. */
  helpDrop: 1.0,
  helpMinY: 1.0,
  /** Yardımcı adamından en fazla bu kadar uzaklaşır (adam çok uzaktaysa ona doğru geri çekilir). */
  helpMaxFromMan: 6.5,

  /** Pivot bölgesi: potaya yakın, boyalının içi ve hemen yanı. */
  post: { maxDistFromMid: 3.3, maxY: 5.0 },
  postBehindDist: 0.8,
  postSideDist: 0.8,
  /** "Top dip köşede" sayılması için. */
  cornerBall: { maxY: 4.2, minDistFromMid: 4.5 },

  /** Savunmacı saha dışına çıkmasın. */
  minY: 0.5,
  minX: 0.3,
  maxX: 14.7,
};

export type ManToManConfig = typeof MAN_TO_MAN_CONFIG;
