"use client";
import Script from "next/script";

export default function ApiDocs() {
  return (
    <div className="card">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
      <div id="swagger" />
      <Script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js" strategy="afterInteractive"
        onReady={() => { (window as any).SwaggerUIBundle?.({ url: "/api/openapi", dom_id: "#swagger" }); }} />
    </div>
  );
}
