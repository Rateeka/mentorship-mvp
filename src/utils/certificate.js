// src/utils/certificate.js
import { jsPDF } from "jspdf";

export function generateCertificate(userName, programTitle = "21-Day Mentorship Program") {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const W = 297;
  const H = 210;

  // Background
  doc.setFillColor(248, 246, 255);
  doc.rect(0, 0, W, H, "F");

  // Outer decorative border
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(1.5);
  doc.rect(8, 8, W - 16, H - 16);

  doc.setDrawColor(165, 184, 252);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, W - 24, H - 24);

  // Gold accent bar top
  doc.setFillColor(245, 158, 11);
  doc.rect(8, 8, W - 16, 4, "F");

  // Gold accent bar bottom
  doc.rect(8, H - 12, W - 16, 4, "F");

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(79, 70, 229);
  doc.text("MENTORPATH", W / 2, 30, { align: "center" });

  // Title
  doc.setFont("times", "bolditalic");
  doc.setFontSize(36);
  doc.setTextColor(30, 27, 75);
  doc.text("Certificate of Completion", W / 2, 55, { align: "center" });

  // Divider line
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.8);
  doc.line(W / 2 - 50, 60, W / 2 + 50, 60);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 120);
  doc.text("This is to certify that", W / 2, 75, { align: "center" });

  // Recipient name
  doc.setFont("times", "bold");
  doc.setFontSize(30);
  doc.setTextColor(30, 27, 75);
  doc.text(userName, W / 2, 95, { align: "center" });

  // Underline for name
  const nameWidth = doc.getTextWidth(userName);
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.5);
  doc.line(W / 2 - nameWidth / 2, 98, W / 2 + nameWidth / 2, 98);

  // Body text
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 100);
  doc.text(
    `has successfully completed all requirements of the`,
    W / 2,
    112,
    { align: "center" }
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(79, 70, 229);
  doc.text(programTitle, W / 2, 123, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 120);
  doc.text(
    "including daily lessons, practical submissions, and a final project.",
    W / 2,
    133,
    { align: "center" }
  );

  // Date
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  doc.setFontSize(11);
  doc.setTextColor(80, 80, 100);
  doc.text(`Issued on: ${today}`, W / 2, 150, { align: "center" });

  // Signature area
  doc.setDrawColor(150, 150, 170);
  doc.setLineWidth(0.4);

  // Left sig
  doc.line(55, 175, 115, 175);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 120);
  doc.text("Program Director", 85, 181, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 70);
  doc.text("MentorPath", 85, 187, { align: "center" });

  // Right sig
  doc.line(182, 175, 242, 175);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 120);
  doc.text("Date of Completion", 212, 181, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 70);
  doc.text(today, 212, 187, { align: "center" });

  // Seal circle
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(1.5);
  doc.circle(W / 2, 175, 14);
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.8);
  doc.circle(W / 2, 175, 12);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(79, 70, 229);
  doc.text("CERTIFIED", W / 2, 173, { align: "center" });
  doc.setFontSize(6);
  doc.text("MENTORPATH", W / 2, 179, { align: "center" });

  // Watermark
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(180, 180, 200);
  doc.text("Certificate ID: MP-" + Date.now(), W / 2, H - 6, { align: "center" });

  doc.save(`${userName.replace(/\s+/g, "_")}_Certificate.pdf`);
}
