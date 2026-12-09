/**
 * PDF Generation Utility for Government Schemes
 * Generates professional PDF documents for scheme details
 */

import { jsPDF } from 'jspdf';

interface UserProfile {
  name: string;
  email?: string;
  age?: number;
  location?: string;
  capital?: number;
}

interface SchemeDetails {
  name: string;
  category: string;
  description: string;
  benefits: string[];
  eligibleGender: string[];
  location: string;
  maxLoan?: string;
  interestRate?: string;
  processingTime?: string;
  eligibilityScore?: number;
  officialWebsite?: string;
}

export function generateSchemePDF(
  scheme: SchemeDetails,
  userProfile: UserProfile,
  eligibilityScore: number
): void {
  // Create new PDF document (A4 size)
  const doc = new jsPDF();
  
  // Page dimensions
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPosition = 20;
  
  // ===== HEADER =====
  doc.setFillColor(139, 92, 246); // Purple
  doc.rect(0, 0, pageWidth, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SHE-Agent', margin, 18);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Smart Hub for Entrepreneurs', pageWidth - margin - 60, 18);
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  yPosition = 45;
  
  // ===== DOCUMENT TITLE =====
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Government Scheme Details', margin, yPosition);
  yPosition += 10;
  
  // Generated date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  const currentDate = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  doc.text(`Generated on: ${currentDate}`, margin, yPosition);
  doc.setTextColor(0, 0, 0);
  yPosition += 15;
  
  // ===== USER INFORMATION =====
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Personal Information', margin, yPosition);
  yPosition += 7;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${userProfile.name}`, margin, yPosition);
  yPosition += 6;
  
  if (userProfile.email) {
    doc.text(`Email: ${userProfile.email}`, margin, yPosition);
    yPosition += 6;
  }
  
  if (userProfile.age) {
    doc.text(`Age: ${userProfile.age} years`, margin, yPosition);
    yPosition += 6;
  }
  
  if (userProfile.location) {
    doc.text(`Location: ${userProfile.location}`, margin, yPosition);
    yPosition += 6;
  }
  
  if (userProfile.capital) {
    doc.text(`Available Capital: ₹${userProfile.capital.toLocaleString('en-IN')}`, margin, yPosition);
    yPosition += 6;
  }
  
  yPosition += 10;
  
  // ===== SCHEME INFORMATION =====
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Scheme Information', margin, yPosition);
  yPosition += 7;
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(scheme.name, margin, yPosition);
  yPosition += 7;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Category: ${scheme.category}`, margin, yPosition);
  yPosition += 6;
  
  doc.text(`Location: ${scheme.location}`, margin, yPosition);
  yPosition += 6;
  
  if (scheme.eligibleGender && scheme.eligibleGender.length > 0) {
    doc.text(`Eligible Gender: ${scheme.eligibleGender.join(', ')}`, margin, yPosition);
    yPosition += 6;
  }
  
  yPosition += 5;
  
  // Description
  doc.setFont('helvetica', 'bold');
  doc.text('Description:', margin, yPosition);
  yPosition += 6;
  
  doc.setFont('helvetica', 'normal');
  const descriptionLines = doc.splitTextToSize(scheme.description, pageWidth - 2 * margin);
  doc.text(descriptionLines, margin, yPosition);
  yPosition += descriptionLines.length * 5 + 8;
  
  // Check if we need a new page
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }
  
  // ===== LOAN DETAILS =====
  if (scheme.maxLoan || scheme.interestRate || scheme.processingTime) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Loan Details', margin, yPosition);
    yPosition += 7;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    if (scheme.maxLoan) {
      doc.text(`Maximum Loan: ${scheme.maxLoan}`, margin, yPosition);
      yPosition += 6;
    }
    
    if (scheme.interestRate) {
      doc.text(`Interest Rate: ${scheme.interestRate}`, margin, yPosition);
      yPosition += 6;
    }
    
    if (scheme.processingTime) {
      doc.text(`Processing Time: ${scheme.processingTime}`, margin, yPosition);
      yPosition += 6;
    }
    
    yPosition += 5;
  }
  
  // Check if we need a new page
  if (yPosition > 230) {
    doc.addPage();
    yPosition = 20;
  }
  
  // ===== BENEFITS =====
  if (scheme.benefits && scheme.benefits.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Benefits', margin, yPosition);
    yPosition += 7;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    scheme.benefits.forEach((benefit, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      const benefitLines = doc.splitTextToSize(`${index + 1}. ${benefit}`, pageWidth - 2 * margin - 5);
      doc.text(benefitLines, margin + 3, yPosition);
      yPosition += benefitLines.length * 5 + 3;
    });
    
    yPosition += 5;
  }
  
  // Check if we need a new page
  if (yPosition > 230) {
    doc.addPage();
    yPosition = 20;
  }
  
  // ===== ELIGIBILITY SCORE =====
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Your Eligibility Score', margin, yPosition);
  yPosition += 10;
  
  // Draw eligibility score with color coding
  const scoreColor: [number, number, number] = eligibilityScore >= 75 
    ? [34, 197, 94]   // Green
    : eligibilityScore >= 50 
    ? [234, 179, 8]   // Yellow
    : [239, 68, 68];  // Red
  
  doc.setFillColor(...scoreColor);
  const barWidth = 100;
  const barHeight = 20;
  const scoreBarWidth = (eligibilityScore / 100) * barWidth;
  
  // Background bar
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, yPosition, barWidth, barHeight, 'F');
  
  // Score bar
  doc.setFillColor(...scoreColor);
  doc.rect(margin, yPosition, scoreBarWidth, barHeight, 'F');
  
  // Score text
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(`${eligibilityScore}%`, margin + barWidth / 2 - 10, yPosition + 13);
  
  doc.setTextColor(0, 0, 0);
  yPosition += 30;
  
  // Eligibility message
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  let eligibilityMessage = '';
  
  if (eligibilityScore >= 75) {
    eligibilityMessage = '✓ You are highly eligible for this scheme. We recommend applying soon!';
  } else if (eligibilityScore >= 50) {
    eligibilityMessage = '⚠ You meet most criteria. Consider improving your profile for better approval chances.';
  } else {
    eligibilityMessage = '✗ Your eligibility is low. Review scheme requirements and improve your profile.';
  }
  
  const messageLines = doc.splitTextToSize(eligibilityMessage, pageWidth - 2 * margin);
  doc.text(messageLines, margin, yPosition);
  yPosition += messageLines.length * 5 + 10;
  
  // ===== OFFICIAL WEBSITE =====
  if (scheme.officialWebsite) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Official Website:', margin, yPosition);
    yPosition += 6;
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(37, 99, 235); // Blue
    doc.textWithLink(scheme.officialWebsite, margin, yPosition, { url: scheme.officialWebsite });
    doc.setTextColor(0, 0, 0);
    yPosition += 10;
  }
  
  // ===== FOOTER =====
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount} | Generated by SHE-Agent | www.she-agent.com`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  // ===== SAVE PDF =====
  const fileName = `${scheme.name.replace(/[^a-zA-Z0-9]/g, '_')}_${userProfile.name.replace(/\s/g, '_')}.pdf`;
  doc.save(fileName);
}
