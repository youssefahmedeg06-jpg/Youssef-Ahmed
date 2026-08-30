import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Client, QcIssue, CompanyMetrics, QcAudit } from '../types';
import { getScoreCategoryLabel, getRiskLevelLabel, getSeverityLabel, getStatusLabel } from './qcScoring';

/**
 * Create a standalone styled container in an isolated iframe, render to PDF, and clean up.
 * This completely isolates rendering from Tailwind v4's root stylesheet that contains unsupported oklch() colors.
 */
async function renderHtmlToPdf(htmlContent: string, filename: string): Promise<void> {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '840px';
  iframe.style.height = '1200px';
  iframe.style.border = 'none';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.zIndex = '-9999';

  document.body.appendChild(iframe);

  try {
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      throw new Error('Unable to access iframe document');
    }

    const fullHtml = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <title>${filename}</title>
          <style>
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              direction: rtl;
              text-align: right;
              background-color: #ffffff;
              color: #1f2937;
              padding: 32px;
              width: 840px;
              font-size: 12px;
              line-height: 1.5;
            }
            table {
              border-collapse: collapse;
              width: 100%;
            }
            th, td {
              border-bottom: 1px solid #e5e7eb;
              padding: 8px 10px;
            }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `;

    iframeDoc.open();
    iframeDoc.write(fullHtml);
    iframeDoc.close();

    // Give browser time to lay out and render fonts
    await new Promise((resolve) => setTimeout(resolve, 300));

    const targetElement = iframeDoc.body;

    const canvas = await html2canvas(targetElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 840,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = 210;
    const pdfHeight = 297;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft > 5) {
      position = position - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
  } catch (error) {
    console.error('Error rendering HTML to PDF:', error);
    window.print();
  } finally {
    if (document.body.contains(iframe)) {
      document.body.removeChild(iframe);
    }
  }
}

/**
 * Capture an existing DOM element and convert it into a crisp A4 PDF.
 */
export async function exportElementToPdf(element: HTMLElement, filename: string): Promise<void> {
  return renderHtmlToPdf(element.innerHTML, filename);
}

/**
 * Export 360° Client Dossier & Background as PDF
 */
export async function exportClientDossierToPdf(client: Client, issues: QcIssue[] = []): Promise<void> {
  const cat = getScoreCategoryLabel(client.scoreCategory);
  const risk = getRiskLevelLabel(client.riskLevel);
  const stat = getStatusLabel(client.status);
  const clientIssues = issues.filter(i => i.clientId === client.id || i.clientName === client.name);

  const html = `
    <div style="font-family: inherit; direction: rtl; text-align: right; line-height: 1.6;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #10b981; padding-bottom: 16px; margin-bottom: 20px;">
        <div>
          <div style="font-size: 11px; color: #10b981; font-weight: bold;">إدارة مراقبة الجودة (Quality Control System)</div>
          <h1 style="font-size: 22px; font-weight: 900; margin: 4px 0 0 0; color: #111827;">ملف العميل المرجعي والتقييم الرقابي الشامل (360° Client Dossier)</h1>
          <div style="font-size: 13px; color: #4b5563; font-weight: bold; margin-top: 4px;">العميل: ${client.name} | رقم الملف: #${client.clientNumber}</div>
        </div>
        <div style="text-align: left; background: #f3f4f6; padding: 10px 14px; border-radius: 12px; border: 1px solid #e5e7eb; font-size: 11px;">
          <div><strong>تاريخ التقرير:</strong> ${new Date().toLocaleDateString('ar-SA')}</div>
          <div><strong>الحالة:</strong> ${stat.label}</div>
          <div><strong>مستوى الخطورة:</strong> ${risk.label}</div>
        </div>
      </div>

      <!-- Main Score Card -->
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 14px; padding: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-size: 11px; color: #166534; font-weight: bold; text-transform: uppercase;">مؤشر تقييم الجودة العام (QC Score)</div>
          <div style="font-size: 32px; font-weight: 900; color: #15803d; line-height: 1;">${client.qcScore} <span style="font-size: 14px; color: #4b5563; font-weight: normal;">/ 100</span></div>
          <div style="font-size: 12px; color: #166534; margin-top: 4px; font-weight: bold;">التصنيف: ${cat.label} (التقييم السابق: ${client.previousScore})</div>
        </div>
        <div style="text-align: left;">
          <div style="font-size: 11px; color: #4b5563;">تقييم رضا العميل (CSAT)</div>
          <div style="font-size: 24px; font-weight: 800; color: #0d9488;">${client.clientRating} <span style="font-size: 12px; color: #6b7280;">/ 10</span></div>
          <div style="font-size: 11px; color: #6b7280;">آخر تواصل: ${client.lastClientContactDate}</div>
        </div>
      </div>

      <!-- Contract & Team Information Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px;">
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px;">
          <div style="font-size: 12px; font-weight: bold; color: #111827; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">بيانات التعاقد والمشروع</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>الشركة / فريق التنفيذ:</strong> ${client.company}</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>القسم الرئيسي:</strong> ${client.department}</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>مدير المشروع (PM):</strong> ${client.projectManager}</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>تاريخ البداية:</strong> ${client.startDate}</div>
          <div style="font-size: 11px;"><strong>تاريخ نهاية العقد:</strong> ${client.endDate}</div>
        </div>

        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px;">
          <div style="font-size: 12px; font-weight: bold; color: #111827; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">الخدمات وقناة التواصل (SOW & Communication)</div>
          <div style="font-size: 11px; margin-bottom: 6px;"><strong>الخدمات المتعاقد عليها:</strong> ${client.contractedServices.join('، ')}</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>مسؤول العميل (WhatsApp):</strong> ${client.whatsappContactPerson || 'غير محدد'}</div>
          <div style="font-size: 11px; margin-bottom: 4px;"><strong>رقم الواتساب:</strong> ${client.whatsappNumber || 'غير محدد'}</div>
          <div style="font-size: 11px;"><strong>تقييم العميل لسبعة:</strong> ${client.clientRating} / 10</div>
        </div>
      </div>

      <!-- 100-Point Score Formula Breakdown -->
      <div style="margin-bottom: 20px;">
        <div style="font-size: 13px; font-weight: bold; color: #111827; margin-bottom: 8px; border-right: 4px solid #10b981; padding-right: 8px;">تفكيك معادلة تقييم الـ QC المعتمدة من 100 نقطة</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: right;">
          <thead>
            <tr style="background: #f3f4f6; border-bottom: 2px solid #e5e7eb;">
              <th style="padding: 8px; font-weight: bold;">معيار التقييم</th>
              <th style="padding: 8px; font-weight: bold;">الوزن النسبي</th>
              <th style="padding: 8px; font-weight: bold;">الدرجة المحققة</th>
              <th style="padding: 8px; font-weight: bold;">نسبة الإنجاز</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">1. جودة المخرجات والتصاميم والمحتوى</td>
              <td style="padding: 8px;">30 نقطة</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.deliverableQuality} / 30</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.deliverableQuality / 30) * 100)}%</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">2. الالتزام بالمواعيد وجدول التسليمات</td>
              <td style="padding: 8px;">20 نقطة</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.deadlineAdherence} / 20</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.deadlineAdherence / 20) * 100)}%</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">3. الالتزام بنطاق العمل والخطة المعتمدة</td>
              <td style="padding: 8px;">20 نقطة</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.scopeAdherence} / 20</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.scopeAdherence / 20) * 100)}%</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">4. انتظام سير العمل والتواصل المستمر</td>
              <td style="padding: 8px;">15 نقطة</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.workflowRegularity} / 15</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.workflowRegularity / 15) * 100)}%</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">5. سرعة وكفاءة معالجة الملاحظات</td>
              <td style="padding: 8px;">10 نقاط</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.issueResolution} / 10</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.issueResolution / 10) * 100)}%</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 8px;">6. قياس رضا العميل المستقل (CSAT)</td>
              <td style="padding: 8px;">5 نقاط</td>
              <td style="padding: 8px; font-weight: bold; color: #15803d;">${client.scoreBreakdown.clientSatisfaction} / 5</td>
              <td style="padding: 8px;">${Math.round((client.scoreBreakdown.clientSatisfaction / 5) * 100)}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Issues History -->
      <div style="margin-bottom: 20px;">
        <div style="font-size: 13px; font-weight: bold; color: #111827; margin-bottom: 8px; border-right: 4px solid #ef4444; padding-right: 8px;">سجل الملاحظات والمشاكل المرصودة (${clientIssues.length})</div>
        ${
          clientIssues.length === 0
            ? '<p style="font-size: 11px; color: #6b7280; background: #f9fafb; padding: 10px; border-radius: 8px;">لا توجد ملاحظات مفتوحة أو سابقة مسجلة لهذا العميل، الأداء ممتار.</p>'
            : `<table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: right;">
                <thead>
                  <tr style="background: #fee2e2; border-bottom: 1px solid #fca5a5;">
                    <th style="padding: 6px;">الكود</th>
                    <th style="padding: 6px;">الملاحظة</th>
                    <th style="padding: 6px;">الخطورة</th>
                    <th style="padding: 6px;">المسؤول</th>
                    <th style="padding: 6px;">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  ${clientIssues
                    .map(
                      iss => `
                    <tr style="border-bottom: 1px solid #f3f4f6;">
                      <td style="padding: 6px; font-weight: bold;">${iss.id}</td>
                      <td style="padding: 6px;">${iss.issue}</td>
                      <td style="padding: 6px; color: ${iss.severity === 'Critical' ? '#dc2626' : '#d97706'}; font-weight: bold;">${iss.severity}</td>
                      <td style="padding: 6px;">${iss.responsibleParty}</td>
                      <td style="padding: 6px;">${iss.status}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>`
        }
      </div>

      <!-- QC Inspector Final Notes & Recommendations -->
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; margin-bottom: 24px;">
        <div style="font-size: 12px; font-weight: bold; color: #111827; margin-bottom: 4px;">الخلاصة الرقابية وتوصيات مراقب الجودة</div>
        <p style="font-size: 11px; color: #4b5563; margin: 0;">${client.notes || client.finalState || 'المشروع يسير وفق الخطة المعتمدة مع التزام كامل بالمعايير الفنية والتعاقدية.'}</p>
      </div>

      <!-- Footer Signatures -->
      <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; display: flex; justify-content: space-between; font-size: 11px; color: #4b5563;">
        <div>
          <strong>إعداد وتدقيق:</strong>
          <div style="font-weight: bold; color: #111827; margin-top: 2px;">مدير مراقبة الجودة (QC Manager)</div>
        </div>
        <div style="text-align: left;">
          <strong>اعتماد الإدارة التنفيذية:</strong>
          <div style="border-bottom: 1px dashed #9ca3af; width: 140px; height: 16px; margin-top: 4px;"></div>
        </div>
      </div>
    </div>
  `;

  await renderHtmlToPdf(html, `ملف_العميل_${client.clientNumber}_${client.name.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Export Weekly Executive Report as PDF
 */
export async function exportWeeklyReportToPdf(clients: Client[], issues: QcIssue[]): Promise<void> {
  const compliantClients = clients.filter(c => c.scoreCategory === 'excellent');
  const delayedOrProblemClients = clients.filter(c => c.scoreCategory === 'needs_improvement' || c.scoreCategory === 'critical');
  const criticalImmediateIssues = issues.filter(i => (i.severity === 'Critical' || i.severity === 'High') && i.status !== 'Resolved');
  const avgScore = (clients.reduce((acc, c) => acc + c.qcScore, 0) / (clients.length || 1)).toFixed(1);

  const html = `
    <div style="font-family: inherit; direction: rtl; text-align: right; line-height: 1.6;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 20px;">
        <div>
          <div style="font-size: 12px; color: #10b981; font-weight: bold;">إدارة مراقبة الجودة (Quality Control System)</div>
          <h1 style="font-size: 20px; font-weight: 900; margin: 4px 0 0 0; color: #111827;">تقرير مراقبة الجودة الأسبوعي الشامل (Executive QC Report)</h1>
          <div style="font-size: 11px; color: #6b7280; margin-top: 2px;">الفترة: الأسبوع الحالي • إجمالي المشاريع المفحوصة: ${clients.length} عميل</div>
        </div>
        <div style="text-align: left; background: #f9fafb; padding: 8px 12px; border-radius: 10px; border: 1px solid #e5e7eb; font-size: 11px;">
          <div><strong>تاريخ الإصدار:</strong> ${new Date().toLocaleDateString('ar-SA')}</div>
          <div><strong>المسؤول:</strong> مدير مراقبة الجودة</div>
          <div><strong>المستلم:</strong> الإدارة التنفيذية</div>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; text-align: center;">
        <div style="background: #f3f4f6; padding: 12px; border-radius: 10px; border: 1px solid #e5e7eb;">
          <span style="font-size: 10px; color: #4b5563; display: block;">إجمالي العملاء</span>
          <strong style="font-size: 20px; color: #111827;">${clients.length}</strong>
        </div>
        <div style="background: #ecfdf5; padding: 12px; border-radius: 10px; border: 1px solid #a7f3d0;">
          <span style="font-size: 10px; color: #065f46; display: block;">متوسط مؤشر الجودة</span>
          <strong style="font-size: 20px; color: #047857;">${avgScore} <span style="font-size: 11px;">/100</span></strong>
        </div>
        <div style="background: #fffbeb; padding: 12px; border-radius: 10px; border: 1px solid #fde68a;">
          <span style="font-size: 10px; color: #92400e; display: block;">مشاريع تحت الملاحظة</span>
          <strong style="font-size: 20px; color: #b45309;">${delayedOrProblemClients.length}</strong>
        </div>
        <div style="background: #fef2f2; padding: 12px; border-radius: 10px; border: 1px solid #fecaca;">
          <span style="font-size: 10px; color: #991b1b; display: block;">حالات حرجة تتطلب تدخلاً</span>
          <strong style="font-size: 20px; color: #dc2626;">${criticalImmediateIssues.length}</strong>
        </div>
      </div>

      <!-- Critical Immediate Issues -->
      ${
        criticalImmediateIssues.length > 0
          ? `
        <div style="background: #fef2f2; border: 1px solid #f87171; border-radius: 12px; padding: 14px; margin-bottom: 20px;">
          <div style="font-size: 13px; font-weight: bold; color: #991b1b; margin-bottom: 8px;">⚠️ المشاكل والشكاوى الحرجة التي تتطلب تدخلاً إدارياً فورياً</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: right;">
            <thead>
              <tr style="background: #fee2e2; border-bottom: 1px solid #fca5a5;">
                <th style="padding: 6px;">العميل</th>
                <th style="padding: 6px;">الشركة المسؤولة</th>
                <th style="padding: 6px;">الملاحظة / المشكلة</th>
                <th style="padding: 6px;">الخطورة</th>
                <th style="padding: 6px;">المسؤول</th>
              </tr>
            </thead>
            <tbody>
              ${criticalImmediateIssues
                .map(
                  i => `
                <tr style="border-bottom: 1px solid #fee2e2;">
                  <td style="padding: 6px; font-weight: bold; color: #7f1d1d;">${i.clientName}</td>
                  <td style="padding: 6px;">${i.company}</td>
                  <td style="padding: 6px;">${i.issue}</td>
                  <td style="padding: 6px; color: #dc2626; font-weight: bold;">${i.severity}</td>
                  <td style="padding: 6px;">${i.responsibleParty}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
          : ''
      }

      <!-- Top Performers -->
      <div style="margin-bottom: 20px;">
        <div style="font-size: 13px; font-weight: bold; color: #111827; margin-bottom: 8px; border-right: 4px solid #10b981; padding-right: 8px;">المشاريع المتميزة والأعلى التزاماً (Top Performers)</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: right;">
          <thead>
            <tr style="background: #f0fdf4; border-bottom: 1px solid #bbf7d0;">
              <th style="padding: 6px;">الرقم</th>
              <th style="padding: 6px;">اسم العميل</th>
              <th style="padding: 6px;">الشركة</th>
              <th style="padding: 6px;">مدير المشروع</th>
              <th style="padding: 6px;">تقييم QC</th>
              <th style="padding: 6px;">رضا العميل</th>
            </tr>
          </thead>
          <tbody>
            ${compliantClients
              .slice(0, 8)
              .map(
                c => `
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 6px; font-weight: bold;">${c.clientNumber}</td>
                <td style="padding: 6px; font-weight: bold;">${c.name}</td>
                <td style="padding: 6px;">${c.company}</td>
                <td style="padding: 6px;">${c.projectManager}</td>
                <td style="padding: 6px; font-weight: bold; color: #15803d;">${c.qcScore}/100</td>
                <td style="padding: 6px; color: #0d9488;">${c.clientRating}/10</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <!-- Strategic Recommendations -->
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; margin-bottom: 24px;">
        <div style="font-size: 12px; font-weight: bold; color: #111827; margin-bottom: 6px;">توصيات إدارة مراقبة الجودة للأسبوع القادم</div>
        <ul style="margin: 0; padding-right: 18px; font-size: 11px; color: #4b5563;">
          <li style="margin-bottom: 4px;"><strong>مراجعة المحتوى والتصاميم قبل الإرسال:</strong> إلزام كافة مديري المشاريع بالتدقيق اللغوي لمنع تكرار الملاحظات.</li>
          <li style="margin-bottom: 4px;"><strong>تسليم خطط النشر مسبقاً:</strong> اعتماد الجداول قبل بداية الشهر بـ 5 أيام عمل كاملة.</li>
          <li style="margin-bottom: 4px;"><strong>تدخل فوري في الحالات الحرجة:</strong> إسناد الحالات المتأخرة لأولويات المعالجة اليومية.</li>
          <li><strong>توثيق محادثات قياس الرضا:</strong> استمرار التواصل المستقل مع العملاء وتوثيق السكرين شوت أسبوعياً.</li>
        </ul>
      </div>

      <!-- Signatures -->
      <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; display: flex; justify-content: space-between; font-size: 11px; color: #4b5563;">
        <div>
          <strong>إعداد وتوثيق:</strong>
          <div style="font-weight: bold; color: #111827; margin-top: 2px;">مدير مراقبة الجودة (Quality Control Manager)</div>
        </div>
        <div style="text-align: left;">
          <strong>اعتماد الإدارة التنفيذية:</strong>
          <div style="border-bottom: 1px dashed #9ca3af; width: 140px; height: 16px; margin-top: 4px;"></div>
        </div>
      </div>
    </div>
  `;

  await renderHtmlToPdf(html, `تقرير_مراقبة_الجودة_الأسبوعي_الشامل.pdf`);
}

/**
 * Export Master QC File Table Summary as PDF
 */
export async function exportMasterFileToPdf(clients: Client[]): Promise<void> {
  const html = `
    <div style="font-family: inherit; direction: rtl; text-align: right; line-height: 1.5;">
      <div style="border-bottom: 2px solid #10b981; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="font-size: 11px; color: #10b981; font-weight: bold;">إدارة مراقبة الجودة (Quality Control System)</div>
        <h1 style="font-size: 18px; font-weight: 900; margin: 4px 0 0 0; color: #111827;">ملف الـ QC الرئيسي - ملخص جودة العملاء والمشاريع (${clients.length} عميل)</h1>
        <div style="font-size: 10px; color: #6b7280; margin-top: 2px;">تاريخ التصدير: ${new Date().toLocaleDateString('ar-SA')}</div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 9px; text-align: right;">
        <thead>
          <tr style="background: #f3f4f6; border-bottom: 2px solid #d1d5db;">
            <th style="padding: 5px;">#</th>
            <th style="padding: 5px;">العميل</th>
            <th style="padding: 5px;">الشركة</th>
            <th style="padding: 5px;">PM</th>
            <th style="padding: 5px;">الخدمات</th>
            <th style="padding: 5px;">تقييم QC</th>
            <th style="padding: 5px;">التصنيف</th>
            <th style="padding: 5px;">الخطورة</th>
            <th style="padding: 5px;">ملاحظات مفتوحة</th>
            <th style="padding: 5px;">الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${clients
            .map((c, i) => {
              const cat = getScoreCategoryLabel(c.scoreCategory);
              const risk = getRiskLevelLabel(c.riskLevel);
              const stat = getStatusLabel(c.status);
              return `
              <tr style="border-bottom: 1px solid #f3f4f6; background: ${i % 2 === 0 ? '#ffffff' : '#f9fafb'};">
                <td style="padding: 5px; font-weight: bold;">${c.clientNumber}</td>
                <td style="padding: 5px; font-weight: bold; color: #111827;">${c.name}</td>
                <td style="padding: 5px;">${c.company}</td>
                <td style="padding: 5px;">${c.projectManager}</td>
                <td style="padding: 5px; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${c.contractedServices.join(', ')}</td>
                <td style="padding: 5px; font-weight: bold; color: #15803d;">${c.qcScore}/100</td>
                <td style="padding: 5px;">${cat.label}</td>
                <td style="padding: 5px; color: ${risk.color}; font-weight: bold;">${risk.label}</td>
                <td style="padding: 5px; color: ${c.openIssuesCount > 0 ? '#dc2626' : '#15803d'}; font-weight: bold;">${c.openIssuesCount}</td>
                <td style="padding: 5px;">${stat.label}</td>
              </tr>
            `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  await renderHtmlToPdf(html, `ملف_الـQC_الرئيسي_لجميع_العملاء.pdf`);
}

/**
 * Export Central Issue Tracker as PDF
 */
export async function exportIssuesToPdf(issues: QcIssue[]): Promise<void> {
  const html = `
    <div style="font-family: inherit; direction: rtl; text-align: right; line-height: 1.5;">
      <div style="border-bottom: 2px solid #ef4444; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="font-size: 11px; color: #ef4444; font-weight: bold;">إدارة مراقبة الجودة (Quality Control System)</div>
        <h1 style="font-size: 18px; font-weight: 900; margin: 4px 0 0 0; color: #111827;">سجل الملاحظات والمشاكل المركزي (Central QC Issue Tracker)</h1>
        <div style="font-size: 10px; color: #6b7280; margin-top: 2px;">إجمالي الملاحظات المرصودة: ${issues.length} | تاريخ التصدير: ${new Date().toLocaleDateString('ar-SA')}</div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 9px; text-align: right;">
        <thead>
          <tr style="background: #fef2f2; border-bottom: 2px solid #fca5a5;">
            <th style="padding: 5px;">الكود</th>
            <th style="padding: 5px;">العميل</th>
            <th style="padding: 5px;">الشركة</th>
            <th style="padding: 5px;">القسم</th>
            <th style="padding: 5px;">الملاحظة والمشكلة</th>
            <th style="padding: 5px;">الخطورة</th>
            <th style="padding: 5px;">المسؤول</th>
            <th style="padding: 5px;">الحالة</th>
            <th style="padding: 5px;">متكررة</th>
          </tr>
        </thead>
        <tbody>
          ${issues
            .map((iss, i) => {
              const sev = getSeverityLabel(iss.severity);
              const stat = getStatusLabel(iss.status);
              return `
              <tr style="border-bottom: 1px solid #f3f4f6; background: ${i % 2 === 0 ? '#ffffff' : '#f9fafb'};">
                <td style="padding: 5px; font-weight: bold;">${iss.id}</td>
                <td style="padding: 5px; font-weight: bold; color: #111827;">${iss.clientName}</td>
                <td style="padding: 5px;">${iss.company}</td>
                <td style="padding: 5px;">${iss.department}</td>
                <td style="padding: 5px;">${iss.issue}</td>
                <td style="padding: 5px; color: ${iss.severity === 'Critical' ? '#dc2626' : '#d97706'}; font-weight: bold;">${sev.label}</td>
                <td style="padding: 5px;">${iss.responsibleParty}</td>
                <td style="padding: 5px;">${stat.label}</td>
                <td style="padding: 5px; color: ${iss.isRepeatIssue ? '#dc2626' : '#6b7280'}; font-weight: bold;">${iss.isRepeatIssue ? 'نعم' : 'لا'}</td>
              </tr>
            `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  await renderHtmlToPdf(html, `سجل_الملاحظات_والمشاكل_QC.pdf`);
}

/**
 * Export Company Quality Report as PDF
 */
export async function exportCompanyReportToPdf(companies: CompanyMetrics[]): Promise<void> {
  const html = `
    <div style="font-family: inherit; direction: rtl; text-align: right; line-height: 1.5;">
      <div style="border-bottom: 2px solid #3b82f6; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="font-size: 11px; color: #3b82f6; font-weight: bold;">إدارة مراقبة الجودة (Quality Control System)</div>
        <h1 style="font-size: 18px; font-weight: 900; margin: 4px 0 0 0; color: #111827;">تقرير تقييم جودة شركات وفرق التنفيذ (Execution Companies Report)</h1>
        <div style="font-size: 10px; color: #6b7280; margin-top: 2px;">تاريخ التصدير: ${new Date().toLocaleDateString('ar-SA')}</div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: right;">
        <thead>
          <tr style="background: #eff6ff; border-bottom: 2px solid #bfdbfe;">
            <th style="padding: 6px;">الشركة / الفريق</th>
            <th style="padding: 6px;">عدد العملاء</th>
            <th style="padding: 6px;">متوسط الجودة (/100)</th>
            <th style="padding: 6px;">جودة المخرجات (/30)</th>
            <th style="padding: 6px;">الالتزام بالمواعيد (/20)</th>
            <th style="padding: 6px;">إجمالي الملاحظات</th>
            <th style="padding: 6px;">الملاحظات المتكررة</th>
            <th style="padding: 6px;">نسبة الإغلاق</th>
          </tr>
        </thead>
        <tbody>
          ${companies
            .map(
              (comp, i) => `
            <tr style="border-bottom: 1px solid #f3f4f6; background: ${i % 2 === 0 ? '#ffffff' : '#f9fafb'};">
              <td style="padding: 6px; font-weight: bold; color: #111827;">${comp.companyName}</td>
              <td style="padding: 6px;">${comp.clientCount}</td>
              <td style="padding: 6px; font-weight: bold; color: #1d4ed8;">${comp.avgQcScore}/100</td>
              <td style="padding: 6px;">${comp.avgDeliverableQuality}/30</td>
              <td style="padding: 6px;">${comp.avgDeadlineAdherence}/20</td>
              <td style="padding: 6px;">${comp.totalIssues}</td>
              <td style="padding: 6px; color: ${comp.repeatIssuesCount > 0 ? '#dc2626' : '#15803d'}; font-weight: bold;">${comp.repeatIssuesCount}</td>
              <td style="padding: 6px; font-weight: bold; color: #15803d;">${comp.resolutionRatePercent}%</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  await renderHtmlToPdf(html, `تقرير_تقييم_جودة_الشركات_QC.pdf`);
}
