const { Applicant, Job, Client } = require('../models/sequelize');
const ErrorResponse = require('../utils/errorResponse');
const exceljs = require('exceljs');
const { PDFDocument, rgb } = require('pdf-lib');

// @desc    Get application funnel analytics
// @route   GET /api/reports/funnel
// @access  Private (admin, hiring_manager)
exports.getFunnelAnalytics = async (req, res, next) => {
  try {
    const applicants = await Applicant.findAll();
    
    const funnel = {
      new: applicants.filter(a => a.status === 'new').length,
      reviewed: applicants.filter(a => a.status === 'reviewed').length,
      interview: applicants.filter(a => a.status === 'interview').length,
      hired: applicants.filter(a => a.status === 'hired').length,
      rejected: applicants.filter(a => a.status === 'rejected').length
    };

    res.status(200).json({ success: true, data: funnel });
  } catch (err) {
    next(err);
  }
};

// @desc    Generate Excel report
// @route   GET /api/reports/export-excel
// @access  Private (admin, hiring_manager)
exports.exportExcel = async (req, res, next) => {
  try {
    const workbook = new exceljs.Workbook();
    const worksheet = workbook.addWorksheet('Applicants');

    // Add headers
    worksheet.columns = [
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Job Title', key: 'jobTitle', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Applied Date', key: 'appliedDate', width: 20 }
    ];

    // Get applicants with job details
    const applicants = await Applicant.findAll({
      include: [{
        model: Job,
        as: 'job',
        attributes: ['title']
      }]
    });

    // Add rows
    applicants.forEach(applicant => {
      worksheet.addRow({
        name: applicant.name,
        email: applicant.email,
        jobTitle: applicant.job.title,
        status: applicant.status,
        appliedDate: applicant.createdAt.toLocaleDateString()
      });
    });

    // Set response headers
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=applicants.xlsx'
    );

    // Send the workbook
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

// @desc    Generate PDF report
// @route   GET /api/reports/export-pdf
// @access  Private (admin, hiring_manager)
exports.exportPDF = async (req, res, next) => {
  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 400]);
    const { height } = page.getSize();
    
    const applicants = await Applicant.findAll({
      include: [{
        model: Job,
        as: 'job',
        attributes: ['title']
      }]
    });
    
    // Add title
    page.drawText('Applicant Report', {
      x: 50,
      y: height - 50,
      size: 24,
      color: rgb(0, 0, 0)
    });

    // Add applicant data
    let y = height - 100;
    applicants.forEach(applicant => {
      page.drawText(`${applicant.name} - ${applicant.job.title} (${applicant.status})`, {
        x: 50,
        y,
        size: 12,
        color: rgb(0, 0, 0)
      });
      y -= 20;
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=applicants.pdf');

    // Send the PDF
    const pdfBytes = await pdfDoc.save();
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    next(err);
  }
};
