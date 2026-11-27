import PDFDocument from 'pdfkit';

/**
 * Generates a professionally typeset, multi-page PDF eBook stream directly to Express response.
 * Supports cover page, copyright & takeaways page, table of contents, and readable chapters.
 */
export function streamGeneratedEbookPdf(ebook, res) {
  const safeFilename = (ebook.title || 'RatuFresh-Edition')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-') + '.pdf';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 64, bottom: 64, left: 64, right: 64 },
    info: {
      Title: ebook.title || 'RatuFresh Press Edition',
      Author: ebook.author || 'RatuFresh Editorial',
      Subject: ebook.subtitle || ebook.category || 'Digital Edition',
      Creator: 'RatuFresh Press (ratufresh.me)'
    }
  });

  doc.pipe(res);

  const accent = ebook.accentColor || '#0F172A';
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  // ================= PAGE 1: EDITORIAL COVER PAGE =================
  doc.rect(0, 0, pageWidth, pageHeight).fill(accent);

  // Subtle decorative inset frame
  doc
    .lineWidth(1)
    .strokeColor('#E5C158')
    .strokeOpacity(0.45)
    .rect(36, 36, pageWidth - 72, pageHeight - 72)
    .stroke();

  doc.strokeOpacity(1);

  // Top imprint header
  doc
    .fillColor('#E5C158')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('RATUFRESH PRESS  •  FREE GLOBAL DIGITAL EDITION', 64, 72, {
      align: 'center',
      characterSpacing: 2
    });

  // Category label
  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(11)
    .text((ebook.category || 'SPECIAL EDITION').toUpperCase(), 64, 150, {
      align: 'center',
      characterSpacing: 2.5
    });

  // Main Book Title
  doc
    .fillColor('#FFFFFF')
    .font('Times-Bold')
    .fontSize(38)
    .text(ebook.title || 'Untitled Edition', 72, 220, {
      align: 'center',
      lineGap: 6
    });

  // Subtitle
  if (ebook.subtitle) {
    doc.moveDown(0.8);
    doc
      .fillColor('#E2E8F0')
      .font('Times-Italic')
      .fontSize(17)
      .text(ebook.subtitle, 84, doc.y, {
        align: 'center',
        lineGap: 5
      });
  }

  // Gold horizontal divider
  const midY = Math.max(doc.y + 36, 460);
  doc
    .moveTo(pageWidth / 2 - 48, midY)
    .lineTo(pageWidth / 2 + 48, midY)
    .lineWidth(1.5)
    .strokeColor('#E5C158')
    .stroke();

  // Author block
  doc
    .fillColor('#F8FAFC')
    .font('Helvetica-Bold')
    .fontSize(13)
    .text(`Written by ${ebook.author || 'RatuFresh Editorial'}`, 64, pageHeight - 160, {
      align: 'center',
      characterSpacing: 0.8
    });

  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(10)
    .text(`${ebook.edition || '2026 Free Digital Edition'}  •  ratufresh.me`, 64, pageHeight - 110, {
      align: 'center'
    });

  // ================= PAGE 2: SYNOPSIS, KEY TAKEAWAYS & CONTENTS =================
  doc.addPage();
  doc.rect(0, 0, pageWidth, pageHeight).fill('#FAF8F5');

  const drawFooter = (pageNum) => {
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(8.5)
      .text(`${ebook.title}  —  ${ebook.author}`, 64, pageHeight - 44, { align: 'left' })
      .text(`ratufresh.me  •  ${pageNum}`, 64, pageHeight - 44, { align: 'right' });
  };

  let currentPageNumber = 2;

  doc
    .fillColor(accent)
    .font('Helvetica-Bold')
    .fontSize(9.5)
    .text('ABOUT THIS EDITION', 64, 68, { characterSpacing: 1.8 });

  doc.moveDown(0.6);
  doc
    .fillColor('#1E293B')
    .font('Times-Roman')
    .fontSize(12)
    .text(ebook.description || 'An independent digital playbook published freely for curious readers around the world.', {
      lineGap: 5,
      align: 'justify'
    });

  // Key Takeaways Box
  if (Array.isArray(ebook.keyTakeaways) && ebook.keyTakeaways.length > 0) {
    doc.moveDown(1.6);
    doc
      .fillColor(accent)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('CORE PRINCIPLES INSIDE', { characterSpacing: 1.8 });

    doc.moveDown(0.5);
    ebook.keyTakeaways.forEach((point) => {
      doc
        .fillColor('#0F172A')
        .font('Times-Roman')
        .fontSize(11.5)
        .text(`•   ${point}`, {
          indent: 8,
          lineGap: 4
        });
      doc.moveDown(0.35);
    });
  }

  // Table of Contents
  const tocList = Array.isArray(ebook.tableOfContents) && ebook.tableOfContents.length > 0
    ? ebook.tableOfContents
    : (ebook.chapters || []).map((c, idx) => ({ chapter: idx + 1, title: c.title, pages: `${idx * 18 + 5}` }));

  if (tocList.length > 0) {
    doc.moveDown(1.6);
    doc
      .fillColor(accent)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('TABLE OF CONTENTS', { characterSpacing: 1.8 });

    doc.moveDown(0.6);
    tocList.forEach((item) => {
      doc
        .fillColor('#334155')
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .text(`Chapter ${String(item.chapter).padStart(2, '0')}   —   ${item.title}`, {
          lineGap: 4
        });
      doc.moveDown(0.3);
    });
  }

  drawFooter(currentPageNumber);

  // ================= CHAPTER PAGES =================
  const chapters = Array.isArray(ebook.chapters) && ebook.chapters.length > 0
    ? ebook.chapters
    : [
        {
          title: 'Introduction & Core Framework',
          content: ebook.description || 'Welcome to this RatuFresh Press digital edition.'
        }
      ];

  chapters.forEach((chap, index) => {
    doc.addPage();
    currentPageNumber++;
    doc.rect(0, 0, pageWidth, pageHeight).fill('#FFFFFF');

    doc
      .fillColor(accent)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(`CHAPTER ${String(index + 1).padStart(2, '0')}`, 64, 68, { characterSpacing: 2 });

    doc.moveDown(0.4);
    doc
      .fillColor('#0F172A')
      .font('Times-Bold')
      .fontSize(22)
      .text(chap.title, { lineGap: 4 });

    doc
      .moveTo(64, doc.y + 8)
      .lineTo(140, doc.y + 8)
      .lineWidth(1.5)
      .strokeColor(accent)
      .stroke();

    doc.moveDown(1.4);

    const paragraphs = String(chap.content || '').split(/\n\s*\n/).filter(Boolean);
    paragraphs.forEach((para) => {
      if (doc.y > pageHeight - 110) {
        drawFooter(currentPageNumber);
        doc.addPage();
        currentPageNumber++;
        doc.rect(0, 0, pageWidth, pageHeight).fill('#FFFFFF');
        doc.y = 68;
      }

      doc
        .fillColor('#1E293B')
        .font('Times-Roman')
        .fontSize(11.8)
        .text(para.trim(), {
          align: 'justify',
          lineGap: 5.5
        });
      doc.moveDown(0.8);
    });

    drawFooter(currentPageNumber);
  });

  // Final Back Page
  doc.addPage();
  currentPageNumber++;
  doc.rect(0, 0, pageWidth, pageHeight).fill('#FAF8F5');

  doc
    .fillColor(accent)
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('SHARE THIS FREE EDITION', 64, pageHeight / 2 - 70, {
      align: 'center',
      characterSpacing: 2
    });

  doc.moveDown(0.8);
  doc
    .fillColor('#0F172A')
    .font('Times-Bold')
    .fontSize(20)
    .text('Knowledge Compounds When Shared.', { align: 'center' });

  doc.moveDown(0.8);
  doc
    .fillColor('#475569')
    .font('Times-Roman')
    .fontSize(12)
    .text(
      `This digital book was published free of charge by RatuFresh Press. If you found an idea inside valuable, pass it along to a friend or explore more free editions at https://ratufresh.me.`,
      90,
      doc.y,
      { align: 'center', lineGap: 5 }
    );

  drawFooter(currentPageNumber);

  doc.end();
}
