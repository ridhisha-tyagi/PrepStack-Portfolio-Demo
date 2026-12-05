/* Shared document styles for the in-app report and its standalone HTML file. */
(() => {
  const styles = `
.report-document{max-width:940px;margin-inline:auto;padding:40px;background:var(--surface,#fff);color:var(--text,#171717);border:1px solid var(--border,#ddd);border-radius:4px;font-family:'Noto Sans',Arial,sans-serif;line-height:1.75}
.report-document *{box-sizing:border-box}
.report-document .report-cover{padding-bottom:32px;border-bottom:2px solid var(--text,#171717)}
.report-document h2{font-size:clamp(30px,3.5vw,44px);line-height:1.15;letter-spacing:-.045em;max-width:24ch;margin-block:20px}
.report-document h3{font-size:23px;letter-spacing:-.025em;line-height:1.4}
.report-document h4{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#555);margin-top:24px;margin-bottom:8px}
.report-document p{overflow-wrap:anywhere}
.report-document .report-cover>p{color:var(--muted,#555);font-size:14px}
.report-document .eyebrow{font-size:11px;letter-spacing:.13em;font-weight:600}
.report-document .tag{display:inline-block;border:1px solid var(--border,#ddd);border-radius:99px;padding:4px 10px;font-size:12px}
.report-document .report-summary{padding:24px;background:var(--surface-soft,#f3f3f3);border-radius:8px;margin-block:32px}
.report-document .report-summary h3{margin-top:0}
.report-document .output-coverage{padding:20px;border:1px solid var(--border,#ddd);border-left:3px solid var(--warning,#8c5c16);background:var(--warning-bg,#fff3d9);border-radius:8px;margin-block:24px;break-inside:avoid}
.report-document .output-coverage h3{margin-top:0}.report-document .output-coverage p{font-size:13px;line-height:1.65}
@media print{.report-document .output-coverage{background:white;color:black}}
.report-document .report-summary ul{padding-left:20px;margin-bottom:0}
.report-document li{margin-bottom:12px}
.report-document nav{border-block:1px solid var(--border,#ddd);padding-block:20px}
.report-document nav ol{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 32px;padding-left:22px}
.report-document a{color:inherit;text-decoration:underline;text-underline-offset:4px}
.report-document .report-analysis{border-top:1px solid var(--border,#ddd);margin-top:40px;padding-top:32px;scroll-margin-top:80px}
.report-document .report-finding{font-size:18px;line-height:1.6;max-width:64ch;border-left:3px solid var(--text,#171717);padding:4px 0 4px 20px}
.report-document .saved-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:0;margin-block:24px;border:1px solid var(--border,#ddd);border-radius:10px;overflow:hidden}
.report-document .saved-metrics .metric{padding:20px;min-width:0;border:0;border-radius:0;border-inline-end:1px solid var(--border,#ddd);box-shadow:none;background:transparent;display:flex;flex-direction:column;justify-content:space-between;gap:12px}
.report-document .saved-metrics .metric:first-child{background:var(--surface-soft,#f3f3f3)}
.report-document .metric span{font-size:12px;line-height:1.5;color:var(--muted,#555)}
.report-document .metric strong{display:block;font-size:clamp(22px,2.4vw,32px);font-weight:600;letter-spacing:-.045em;line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.report-document .table-scroll,.report-document .chart-scroll{max-width:100%;overflow-x:auto;border:1px solid var(--border,#ddd);border-radius:8px}
.report-document table{width:100%;border-collapse:collapse;font-size:14px}
.report-document th{background:var(--surface-soft,#f3f3f3);font-size:12px;font-weight:600;white-space:nowrap}
.report-document td,.report-document th{padding:14px 16px;text-align:left;border:0;border-bottom:1px solid var(--border,#ddd)}
.report-document tbody tr:last-child td{border-bottom:0}
.report-document .numeric{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.report-document .small{font-size:12px}.report-document .small,.report-document .muted{color:var(--muted,#555)}
.report-document .saved-chart{margin:28px 0}.report-document figcaption{font-size:12px;line-height:1.5;color:var(--muted,#555);margin-bottom:16px}
.report-document svg{display:block;width:100%;min-width:520px;height:auto;fill:none;stroke:none}
.report-document svg text{fill:var(--muted,#555);font:12px 'Noto Sans',Arial,sans-serif;stroke:none}
.report-document .chart-bar{fill:var(--chart-plum,#8a48ce);opacity:.8}.report-document .chart-highlight{fill:var(--chart-teal,#168eab);opacity:1}
.report-document .chart-grid{stroke:var(--border,#ddd);stroke-dasharray:3 5}.report-document .chart-zero{stroke:var(--muted,#555)}
.report-document .chart-series{stroke:var(--chart-teal,#168eab);stroke-width:2.5;fill:none}.report-document .chart-point{fill:var(--surface,#fff);stroke:var(--chart-teal,#168eab);stroke-width:2}
.report-document .chart-series.amber{stroke:var(--chart-amber,#cc3fb4)}
.report-document .range-box{fill:var(--accent-soft,#eee6ff);stroke:var(--chart-plum,#8a48ce)}
.report-document .customer-frequency{display:grid;grid-template-columns:1fr 1fr auto;gap:16px;padding-block:16px;border-bottom:1px solid var(--border,#ddd)}
.report-document meter{width:100%;accent-color:var(--chart-teal,#168eab)}
.report-document details{font-size:13px;padding:16px;background:var(--surface-soft,#f3f3f3);border-radius:8px}
.report-document summary{cursor:pointer}
@media(max-width:650px){.report-document{padding:22px}.report-document nav ol,.report-document .customer-frequency{grid-template-columns:1fr}.report-document .saved-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.report-document .metric{padding:14px}}
@media print{.report-document{padding:0;border:0;max-width:none}.report-document .report-analysis{break-before:page}.report-document .saved-metrics,.report-document figure,.report-document table{break-inside:avoid}.report-document .table-scroll,.report-document .chart-scroll{overflow:visible}.report-document svg{min-width:0!important}.report-document a{text-decoration:none}}
`
  window.PrepstackReportStyles = styles
  if (typeof document !== 'undefined' && document.head) {
    const style = document.createElement('style')
    style.id = 'prepstack-report-styles'
    style.textContent = styles
    document.head.append(style)
  }
})()
