<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>XML Sitemap – moviehub.stream</title>
        <style>
          body {
            margin: 0;
            padding: 32px 20px;
            background: #060a14;
            color: #e2e8f0;
            font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
          }
          .wrap {
            max-width: 980px;
            margin: 0 auto;
          }
          .header {
            background: linear-gradient(135deg, rgba(229,9,20,0.16), rgba(15,23,42,0.92));
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 16px;
            padding: 22px 24px;
            margin-bottom: 22px;
          }
          h1 {
            margin: 0 0 8px;
            font-size: 22px;
            color: #ffffff;
          }
          p {
            margin: 0;
            font-size: 13.5px;
            line-height: 1.55;
            color: #94a3b8;
          }
          .meta {
            margin-top: 12px;
            display: inline-block;
            padding: 4px 12px;
            border-radius: 999px;
            background: rgba(16,185,129,0.15);
            border: 1px solid rgba(16,185,129,0.35);
            color: #34d399;
            font-size: 12px;
            font-weight: 700;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            background: #0b1120;
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 14px;
            overflow: hidden;
          }
          th, td {
            padding: 12px 16px;
            text-align: left;
            border-bottom: 1px solid rgba(255,255,255,0.06);
            font-size: 13px;
          }
          th {
            background: rgba(255,255,255,0.04);
            color: #cbd5e1;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 0.06em;
          }
          tr:hover td {
            background: rgba(255,255,255,0.03);
          }
          a {
            color: #f87171;
            text-decoration: none;
            font-weight: 600;
            word-break: break-all;
          }
          a:hover {
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="header">
            <h1>XML Sitemap — moviehub.stream</h1>
            <p>Search-engine compliant XML sitemap generated for Google Search Console, Bing Webmaster Tools, and AI crawlers.</p>
            <xsl:choose>
              <xsl:when test="sm:sitemapindex">
                <span class="meta">Sitemap Index: <xsl:value-of select="count(sm:sitemapindex/sm:sitemap)"/> Sitemap(s)</span>
              </xsl:when>
              <xsl:otherwise>
                <span class="meta">Canonical URLs: <xsl:value-of select="count(sm:urlset/sm:url)"/></span>
              </xsl:otherwise>
            </xsl:choose>
          </div>
          <xsl:choose>
            <xsl:when test="sm:sitemapindex">
              <table>
                <thead>
                  <tr>
                    <th>Sitemap URL</th>
                    <th>Last Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sm:sitemapindex/sm:sitemap">
                    <tr>
                      <td><a href="{sm:loc}"><xsl:value-of select="sm:loc"/></a></td>
                      <td><xsl:value-of select="sm:lastmod"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:when>
            <xsl:otherwise>
              <table>
                <thead>
                  <tr>
                    <th>Canonical Page URL</th>
                    <th>Images</th>
                    <th>Last Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sm:urlset/sm:url">
                    <tr>
                      <td><a href="{sm:loc}"><xsl:value-of select="sm:loc"/></a></td>
                      <td><xsl:value-of select="count(image:image)"/></td>
                      <td><xsl:value-of select="sm:lastmod"/></td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:otherwise>
          </xsl:choose>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
