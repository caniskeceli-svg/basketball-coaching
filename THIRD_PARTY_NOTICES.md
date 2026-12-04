# Üçüncü taraf yazılımlar

## douvy/hooping — şut fiziği

`src/games/hoopPhysics.ts` dosyasının fizik çekirdeği https://github.com/douvy/hooping projesinin `lib/hoop.ts` dosyasından alınmıştır.

```
MIT License

Copyright (c) 2026 douvy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## CarlosSardo/hoops88 — Retro Hoops mekaniği

`src/gamecenter/games/retroHoops.ts` (Retro Hoops) oyun mekaniği https://github.com/CarlosSardo/hoops88 projesinden (commit `44c93d0`) TypeScript'e uyarlanmıştır: bas-tut-bırak güç ölçeri, açı ayarı, yan duvardan Süper Şut, kombo çarpanı, kombo büyüdükçe kayan pota ve aynı cihazda 2 kişilik düello. Kod Game SDK'ya göre yeniden yazıldı. Çizimler ve sesler bu projede kodla üretilir; projeden görsel, ses veya font dosyası alınmadı.

```
MIT License

Copyright (c) 2026 Carlos Sardo and Eduardo Sardo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fikir kaynakları (kod alınmadı)

- **Free Throw Fun** (https://github.com/Ozymandros/basketball-free-throw, MIT): atış yolunu gösteren önizleme yayı fikri.
- **Vibe Basketball** (https://github.com/mike007jd/vibebasketball, MIT): Üçlük Yarışması oyun biçimi fikri.
- **Dunkman** (https://github.com/cxong/Dunkman, MIT): zamanlamayla smaç fikri.

## cxong/Dunkman — smaç oyunu mekaniği

`src/games/dunkFlight.ts` (Smaç Uçuşu) oyun mantığı https://github.com/cxong/Dunkman (Ludum Dare 46) projesinin `dunkman.moon` dosyasından uyarlanmıştır: savunmacı kol savurma desenleri, zorluk artışı, can ve dokunulmazlık süresi. Çizimler ve dokunmatik kontrol bu projeye aittir.

```
MIT License

Copyright (c) 2020 Cong

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## lonski67/hoops — mekanik referansı (kod kopyalanmadı)

Maç simülatörü (`src/match/`) yazılırken https://github.com/lonski67/hoops projesinin oyun mekanikleri incelendi (README'de "License: MIT" yazıyor; depoda ayrı LICENSE dosyası yok). Kod kopyalanmadı; şu fikirler özgün kodla yeniden uygulandı: şut hazırlığında savunmacının yaklaşması (closeout), basılı tutup bırakılan şut gücü ve ideal bölge bonusu, her top değişiminde check-ball, solda joystick ve sağda şut/pas/çal düğmeleri, sprite'ların kodla üretilmesi. Projedeki görseller (`assets/backgrounds`) ve NBA/WNBA takım adları kullanılmadı.

## Supabase JS SDK ve iceberg-js

Supabase JS SDK aile Auth ve RPC işlemlerinde kullanılır. iceberg-js SDK’nın kilitli dolaylı bağımlılığıdır.

```
MIT License

Copyright (c) 2020 Supabase
Copyright (c) 2025 Supabase (iceberg-js)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

## tslib

SDK’nın dolaylı TypeScript çalışma zamanı bağımlılığıdır.

```
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
```
