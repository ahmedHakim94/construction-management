import dayjs from "dayjs";
import type { TFunction } from "i18next";
import type { PaymentDetails, PaymentSummary } from "../types";
import { formatAmount } from "../utils";

type PdfDocWithArabic = {
  processArabic?: (text: string) => string;
  lastAutoTable?: { finalY?: number };
};

interface ExportStatementParams {
  summary: PaymentSummary;
  dailyWorks: PaymentDetails["dailyWorks"];
  transactions: PaymentDetails["transactions"];
  statusLabel: string;
  isRtl: boolean;
  t: TFunction;
}

function calcWorkingHours(start: string, end: string): string {
  const hours = (new Date(end).getTime() - new Date(start).getTime()) / 3600000;
  return Math.max(0, hours).toFixed(2);
}

function buildStatementFilename(summary: PaymentSummary, title: string, ext: "pdf" | "xlsx"): string {
  const safeContractor = summary.contractorName
    .replace(/[\\/:*?"<>|]/g, "_")
    .trim();
  const period = `${summary.year}-${String(summary.month).padStart(2, "0")}`;
  return `${title}_${safeContractor}_${period}.${ext}`;
}

export async function exportPaymentStatementPdf({
  summary,
  dailyWorks,
  transactions,
  statusLabel,
  isRtl,
  t,
}: ExportStatementParams): Promise<void> {
  const [{ jsPDF }, { default: autoTable }, { loadPdfFonts }] =
    await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
      import("@/features/reports/utils/exportPdf"),
    ]);

  const fonts = await loadPdfFonts();

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  doc.addFileToVFS("Amiri-Regular.ttf", fonts.regular);
  doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
  doc.addFileToVFS("Amiri-Bold.ttf", fonts.bold);
  doc.addFont("Amiri-Bold.ttf", "Amiri", "bold");
  doc.setFont("Amiri", "normal");

  const docExt = doc as unknown as PdfDocWithArabic;
  const processText = (text: string | null | undefined): string => {
    if (text == null || text === "") return "-";
    const str = String(text);
    return typeof docExt.processArabic === "function"
      ? docExt.processArabic(str)
      : str;
  };

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const alignEdge = isRtl ? pageWidth - margin : margin;
  const textAlign = isRtl ? ("right" as const) : ("left" as const);

  // Header Title
  const statementTitle = t("payments:statementTitle");
  doc.setFont("Amiri", "bold");
  doc.setFontSize(16);
  doc.setTextColor(36, 74, 100);
  doc.text(processText(statementTitle), alignEdge, 15, {
    align: textAlign,
  });

  // Clean Metadata Table (avoids mixed RTL/LTR separator flipping)
  const period = `${String(summary.month).padStart(2, "0")}/${summary.year}`;
  const phoneDisplay = summary.contractorPhone?.trim() || "-";

  const metaPairs: [string, string][] = [
    [t("payments:contractor"), summary.contractorName],
    [t("payments:project"), summary.projectName],
    [t("payments:period"), period],
    [t("payments:status"), statusLabel],
    [t("payments:contractorPhone"), phoneDisplay],
    [t("reports:exportDate"), dayjs().format("YYYY-MM-DD HH:mm")],
  ];

  const metaHeaders = (isRtl ? [...metaPairs].reverse() : metaPairs).map(
    ([label]) => processText(label),
  );
  const metaValues = (isRtl ? [...metaPairs].reverse() : metaPairs).map(
    ([, val]) => processText(val),
  );

  autoTable(doc, {
    startY: 19,
    head: [metaHeaders],
    body: [metaValues],
    theme: "plain",
    margin: { left: margin, right: margin },
    styles: {
      font: "Amiri",
      fontSize: 8.5,
      halign: "center",
      valign: "middle",
      cellPadding: 2,
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [71, 85, 105],
      fontStyle: "bold",
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
      textColor: [15, 23, 42],
    },
  });

  // Section 1: Financial Summary
  let cursorY = (docExt.lastAutoTable?.finalY ?? 34) + 5;
  const summaryHeaders = [
    t("payments:grossAmount"),
    t("payments:totalDeductions"),
    t("payments:netAmount"),
    t("payments:paidAmount"),
    t("payments:remainingAmount"),
  ];
  const summaryValues = [
    formatAmount(summary.grossAmount),
    formatAmount(summary.totalDeductions),
    formatAmount(summary.netAmount),
    formatAmount(summary.paidAmount),
    formatAmount(summary.remainingAmount),
  ];

  autoTable(doc, {
    startY: cursorY,
    head: [(isRtl ? [...summaryHeaders].reverse() : summaryHeaders).map(processText)],
    body: [(isRtl ? [...summaryValues].reverse() : summaryValues).map(processText)],
    theme: "grid",
    margin: { left: margin, right: margin },
    styles: {
      font: "Amiri",
      fontSize: 9.5,
      halign: "center",
      valign: "middle",
      cellPadding: 3,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [36, 74, 100],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    bodyStyles: {
      fillColor: [248, 250, 252],
      textColor: [15, 23, 42],
      fontStyle: "bold",
    },
  });

  // Section 2: Daily Work Records
  cursorY = (docExt.lastAutoTable?.finalY ?? 55) + 8;
  doc.setFont("Amiri", "bold");
  doc.setFontSize(12);
  doc.setTextColor(36, 74, 100);
  doc.text(
    processText(`${t("payments:dailyWorkRecords")} - ${dailyWorks.length}`),
    alignEdge,
    cursorY,
    { align: textAlign },
  );

  const dwHeaders = [
    t("payments:date"),
    t("payments:equipment"),
    t("payments:task"),
    t("payments:workingHours"),
    t("payments:hourRate"),
    t("dailyWork:cost", "Cost"),
    t("dailyWork:deduction", "Deduction"),
    t("payments:deductionReason"),
    t("payments:netAmount"),
  ];
  const orderedDwHeaders = (isRtl ? [...dwHeaders].reverse() : dwHeaders).map(
    processText,
  );

  const dwBody =
    dailyWorks.length > 0
      ? dailyWorks.map((rec) => {
          const row = [
            dayjs(rec.start_datetime).format("YYYY-MM-DD"),
            rec.equipmentName ?? rec.temporary_equipment_name ?? "-",
            rec.taskName ?? "-",
            calcWorkingHours(rec.start_datetime, rec.end_datetime),
            formatAmount(rec.hour_rate),
            formatAmount(rec.cost),
            formatAmount(rec.deduction),
            rec.deduction_reason ?? "-",
            formatAmount(Number(rec.cost) - Number(rec.deduction)),
          ];
          return (isRtl ? [...row].reverse() : row).map(processText);
        })
      : [
          [
            {
              content: processText(t("payments:noDailyWorkRecordsFound")),
              colSpan: dwHeaders.length,
              styles: { halign: "center" as const },
            },
          ],
        ];

  autoTable(doc, {
    startY: cursorY + 3,
    head: [orderedDwHeaders],
    body: dwBody,
    theme: "grid",
    margin: { left: margin, right: margin, bottom: 16 },
    styles: {
      font: "Amiri",
      fontSize: 8.5,
      halign: "center",
      valign: "middle",
      cellPadding: 2.5,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [36, 74, 100],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Section 3: Payment History
  cursorY = (docExt.lastAutoTable?.finalY ?? 100) + 8;
  if (cursorY > pageHeight - 35) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFont("Amiri", "bold");
  doc.setFontSize(12);
  doc.setTextColor(36, 74, 100);
  doc.text(
    processText(`${t("payments:paymentHistory")} - ${transactions.length}`),
    alignEdge,
    cursorY,
    { align: textAlign },
  );

  const txHeaders = [
    t("payments:date"),
    t("payments:paymentAmount"),
    t("payments:paymentMethod"),
    t("payments:transferReferenceNumber"),
    t("payments:notes"),
  ];
  const orderedTxHeaders = (isRtl ? [...txHeaders].reverse() : txHeaders).map(
    processText,
  );

  const txBody =
    transactions.length > 0
      ? transactions.map((tx) => {
          const row = [
            tx.paymentDate || "-",
            formatAmount(tx.amount),
            t(
              tx.paymentMethod === "CASH"
                ? "payments:cash"
                : "payments:transfer",
            ),
            tx.referenceNumber ?? "-",
            tx.notes || "-",
          ];
          return (isRtl ? [...row].reverse() : row).map(processText);
        })
      : [
          [
            {
              content: processText(t("payments:noPaymentsRecorded")),
              colSpan: txHeaders.length,
              styles: { halign: "center" as const },
            },
          ],
        ];

  autoTable(doc, {
    startY: cursorY + 3,
    head: [orderedTxHeaders],
    body: txBody,
    theme: "grid",
    margin: { left: margin, right: margin, bottom: 16 },
    styles: {
      font: "Amiri",
      fontSize: 8.5,
      halign: "center",
      valign: "middle",
      cellPadding: 2.5,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [18, 140, 126],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Page numbers footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setFont("Amiri", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`${i} / ${totalPages}`, pageWidth / 2, pageHeight - 7, {
      align: "center",
    });
  }

  doc.save(buildStatementFilename(summary, statementTitle, "pdf"));
}

export async function exportPaymentStatementExcel({
  summary,
  dailyWorks,
  transactions,
  statusLabel,
  isRtl,
  t,
}: ExportStatementParams): Promise<void> {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const statementTitle = t("payments:statementTitle");

  const sheet = workbook.addWorksheet(statementTitle.slice(0, 31), {
    views: [{ rightToLeft: isRtl }],
  });

  const period = `${String(summary.month).padStart(2, "0")}/${summary.year}`;
  const phoneDisplay = summary.contractorPhone?.trim() || "-";

  // Title Row
  const titleRow = sheet.addRow([statementTitle]);
  titleRow.font = { size: 15, bold: true, color: { argb: "FF244A64" } };
  sheet.mergeCells(1, 1, 1, 9);
  titleRow.alignment = { horizontal: isRtl ? "right" : "left" };

  // Metadata Rows
  sheet.addRow([
    t("payments:contractor"),
    summary.contractorName,
    t("payments:contractorPhone"),
    phoneDisplay,
    t("payments:project"),
    summary.projectName,
    t("payments:period"),
    period,
    statusLabel,
  ]);
  sheet.addRow([]);

  // Section 1: Financial Summary
  const sumHeader = sheet.addRow([
    t("payments:grossAmount"),
    t("payments:totalDeductions"),
    t("payments:netAmount"),
    t("payments:paidAmount"),
    t("payments:remainingAmount"),
  ]);
  sumHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF244A64" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });

  const sumValues = sheet.addRow([
    Number(summary.grossAmount) || 0,
    Number(summary.totalDeductions) || 0,
    Number(summary.netAmount) || 0,
    Number(summary.paidAmount) || 0,
    Number(summary.remainingAmount) || 0,
  ]);
  sumValues.eachCell((cell) => {
    cell.font = { bold: true };
    cell.numFmt = "#,##0.00";
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });

  sheet.addRow([]);

  // Section 2: Daily Work Records
  const dwTitle = sheet.addRow([
    `${t("payments:dailyWorkRecords")} (${dailyWorks.length})`,
  ]);
  dwTitle.font = { size: 12, bold: true, color: { argb: "FF244A64" } };

  const dwHeader = sheet.addRow([
    t("payments:date"),
    t("payments:equipment"),
    t("payments:task"),
    t("payments:workingHours"),
    t("payments:hourRate"),
    t("dailyWork:cost", "Cost"),
    t("dailyWork:deduction", "Deduction"),
    t("payments:deductionReason"),
    t("payments:netAmount"),
  ]);
  dwHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF244A64" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });

  if (dailyWorks.length > 0) {
    for (const rec of dailyWorks) {
      const row = sheet.addRow([
        dayjs(rec.start_datetime).format("YYYY-MM-DD"),
        rec.equipmentName ?? rec.temporary_equipment_name ?? "-",
        rec.taskName ?? "-",
        Number(calcWorkingHours(rec.start_datetime, rec.end_datetime)),
        Number(rec.hour_rate) || 0,
        Number(rec.cost) || 0,
        Number(rec.deduction) || 0,
        rec.deduction_reason ?? "-",
        (Number(rec.cost) || 0) - (Number(rec.deduction) || 0),
      ]);
      [4, 5, 6, 7, 9].forEach((colIdx) => {
        row.getCell(colIdx).numFmt = "#,##0.00";
      });
      row.alignment = { horizontal: "center", vertical: "middle" };
    }
  } else {
    sheet.addRow([t("payments:noDailyWorkRecordsFound")]);
  }

  sheet.addRow([]);

  // Section 3: Payment History
  const txTitle = sheet.addRow([
    `${t("payments:paymentHistory")} (${transactions.length})`,
  ]);
  txTitle.font = { size: 12, bold: true, color: { argb: "FF128C7E" } };

  const txHeader = sheet.addRow([
    t("payments:date"),
    t("payments:paymentAmount"),
    t("payments:paymentMethod"),
    t("payments:transferReferenceNumber"),
    t("payments:notes"),
  ]);
  txHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF128C7E" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });

  if (transactions.length > 0) {
    for (const tx of transactions) {
      const row = sheet.addRow([
        tx.paymentDate || "-",
        Number(tx.amount) || 0,
        t(
          tx.paymentMethod === "CASH"
            ? "payments:cash"
            : "payments:transfer",
        ),
        tx.referenceNumber ?? "-",
        tx.notes || "-",
      ]);
      row.getCell(2).numFmt = "#,##0.00";
      row.alignment = { horizontal: "center", vertical: "middle" };
    }
  } else {
    sheet.addRow([t("payments:noPaymentsRecorded")]);
  }

  sheet.columns = [
    { width: 16 },
    { width: 20 },
    { width: 22 },
    { width: 16 },
    { width: 22 },
    { width: 16 },
    { width: 16 },
    { width: 22 },
    { width: 18 },
  ];

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildStatementFilename(summary, statementTitle, "xlsx");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
