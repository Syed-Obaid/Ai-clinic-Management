const PDFDocument = require('pdfkit');

const generatePrescriptionPDF = (prescriptionData) => {
    return new Promise((resolve, reject) => {
        try {
            const { doctor, patient, medicines, instructions, date } = prescriptionData;
            const doc = new PDFDocument({ margin: 50 });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => resolve(Buffer.concat(buffers)));

            // ── Header ──────────────────────────────────────────────
            doc
                .rect(0, 0, doc.page.width, 90)
                .fill('#0f4c81');

            doc
                .fillColor('#ffffff')
                .fontSize(24)
                .font('Helvetica-Bold')
                .text('ClinicAI', 50, 20);

            doc
                .fontSize(10)
                .font('Helvetica')
                .text('AI-Powered Clinic Management System', 50, 50)
                .text('support@clinicai.com | +1-800-CLINIC', 50, 65);

            doc.moveDown(4);

            // ── Prescription Title ─────────────────────────────────
            doc
                .fillColor('#0f4c81')
                .fontSize(18)
                .font('Helvetica-Bold')
                .text('PRESCRIPTION', { align: 'center' });

            doc
                .moveTo(50, doc.y + 5)
                .lineTo(doc.page.width - 50, doc.y + 5)
                .strokeColor('#0f4c81')
                .lineWidth(2)
                .stroke();

            doc.moveDown();

            // ── Doctor & Patient Info ──────────────────────────────
            doc.fillColor('#333333').fontSize(11).font('Helvetica-Bold');
            doc.text(`Doctor: `, { continued: true }).font('Helvetica').text(doctor?.name || 'N/A');
            doc.font('Helvetica-Bold').text('Date: ', { continued: true }).font('Helvetica').text(new Date(date).toLocaleDateString());
            doc.moveDown(0.5);
            doc
                .rect(50, doc.y, doc.page.width - 100, 50)
                .fillAndStroke('#f0f4ff', '#ccd9f0');

            const boxTop = doc.y + 8;
            doc
                .fillColor('#333333')
                .font('Helvetica-Bold')
                .fontSize(11)
                .text(`Patient: `, 60, boxTop, { continued: true })
                .font('Helvetica')
                .text(patient?.name || 'N/A');

            doc
                .font('Helvetica-Bold')
                .text(`Age/Gender: `, 60, boxTop + 18, { continued: true })
                .font('Helvetica')
                .text(`${patient?.age || 'N/A'} / ${patient?.gender || 'N/A'}`);

            doc.moveDown(3.5);

            // ── Medicines Table ────────────────────────────────────
            doc
                .fillColor('#0f4c81')
                .fontSize(13)
                .font('Helvetica-Bold')
                .text('Medicines', 50, doc.y);

            doc.moveDown(0.3);

            // Table header
            const tableTop = doc.y;
            const col = [50, 220, 350, 480];

            doc
                .rect(50, tableTop, doc.page.width - 100, 22)
                .fill('#0f4c81');

            doc
                .fillColor('#ffffff')
                .fontSize(10)
                .font('Helvetica-Bold')
                .text('Medicine', col[0] + 5, tableTop + 6)
                .text('Dosage', col[1] + 5, tableTop + 6)
                .text('Frequency', col[2] + 5, tableTop + 6);

            doc.moveDown(0.2);

            medicines.forEach((med, index) => {
                const rowY = tableTop + 22 + index * 22;
                if (index % 2 === 0) {
                    doc.rect(50, rowY, doc.page.width - 100, 22).fill('#f9fafc');
                }
                doc
                    .fillColor('#333333')
                    .fontSize(10)
                    .font('Helvetica')
                    .text(med.name, col[0] + 5, rowY + 6, { width: col[1] - col[0] - 10 })
                    .text(med.dosage, col[1] + 5, rowY + 6, { width: col[2] - col[1] - 10 })
                    .text(med.frequency, col[2] + 5, rowY + 6, { width: col[3] - col[2] - 10 });
            });

            doc.moveDown(medicines.length + 1);

            // ── Instructions ───────────────────────────────────────
            if (instructions) {
                doc
                    .fillColor('#0f4c81')
                    .fontSize(13)
                    .font('Helvetica-Bold')
                    .text('Doctor\'s Instructions', 50, doc.y);

                doc.moveDown(0.3);

                doc
                    .fillColor('#444444')
                    .fontSize(10)
                    .font('Helvetica')
                    .text(instructions, 50, doc.y, { width: doc.page.width - 100 });
            }

            // ── Footer ────────────────────────────────────────────
            doc
                .rect(0, doc.page.height - 50, doc.page.width, 50)
                .fill('#0f4c81');

            doc
                .fillColor('#ffffff')
                .fontSize(9)
                .font('Helvetica')
                .text(
                    'This prescription is generated by ClinicAI. Always consult your doctor before making changes.',
                    50,
                    doc.page.height - 35,
                    { align: 'center' }
                );

            doc.end();
        } catch (err) {
            reject(err);
        }
    });
};

module.exports = { generatePrescriptionPDF };
