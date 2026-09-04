'use client';

import Script from 'next/script';

const ORG_CODE = process.env.NEXT_PUBLIC_FRU_ORG_CODE ?? 'AGRRNPFP';

export default function FundraiseUpScript() {
  return (
    <Script
      id="fundraiseup"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `window.fundraiseup_livemode = false;(function(w,d,s,n,a){if(!w[n]){var l='call,catch,on,once,set,then,track,openCheckout'.split(','),i,o=function(n){return'function'==typeof n?o.l.push([arguments])&&o:function(){return o.l.push([n,arguments])&&o}},t=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=!0;j.src='https://cdn.fundraiseup.com/widget/'+a+'';t.parentNode.insertBefore(j,t);o.s=Date.now();o.v=5;o.h=w.location.href;o.l=[];for(i=0;i<8;i++)o[l[i]]=o(l[i]);w[n]=o}})(window,document,'script','FundraiseUp','${ORG_CODE}');`,
      }}
    />
  );
}
