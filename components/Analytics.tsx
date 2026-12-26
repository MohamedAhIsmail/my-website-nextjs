import Script from "next/script";

interface AnalyticsProps {
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  facebookPixelId?: string;
}

/**
 * The tracking services whose ids are filled in on the dashboard's settings
 * page, which only accepts well-formed ids. Local visits are never counted.
 */
export function Analytics({
  googleAnalyticsId,
  googleTagManagerId,
  facebookPixelId,
}: AnalyticsProps) {
  if (process.env.NODE_ENV !== "production") return null;

  return (
    <>
      {googleAnalyticsId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", ${JSON.stringify(googleAnalyticsId)});`}
          </Script>
        </>
      )}
      {googleTagManagerId && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;
j.src="https://www.googletagmanager.com/gtm.js?id="+i;f.parentNode.insertBefore(j,f);
})(window,document,"script","dataLayer",${JSON.stringify(googleTagManagerId)});`}
        </Script>
      )}
      {facebookPixelId && (
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
fbq("init", ${JSON.stringify(facebookPixelId)});
fbq("track", "PageView");`}
        </Script>
      )}
    </>
  );
}
