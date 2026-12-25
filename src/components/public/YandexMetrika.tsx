'use client';

import Script from 'next/script';

export default function YandexMetrika({ counterId }: { counterId?: string | null }) {
  const id = (counterId || '').trim();
  if (!id) return null;

  const code = `
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < e.scripts.length; j++) { if (e.scripts[j].src === r) { return; } }
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
window.__MIR_YM_ID__ = '${id.replace(/[^0-9]/g, '')}';
ym(${Number(id.replace(/[^0-9]/g, '')) || 0}, 'init', {
  clickmap: true,
  trackLinks: true,
  accurateTrackBounce: true,
  webvisor: true
});
`;

  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive">
        {code}
      </Script>
      <noscript>
        <div>
          <img
            src={`https://mc.yandex.ru/watch/${Number(id.replace(/[^0-9]/g, '')) || ''}`}
            style={{ position: 'absolute', left: '-9999px' }}
            alt=""
          />
        </div>
      </noscript>
    </>
  );
}
