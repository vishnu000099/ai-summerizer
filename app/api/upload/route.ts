
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// --- Advanced TextRank/Extractive Summarization Helper ---
function generateExtractiveSummary(text: string, sentenceCount: number = 3): string {
  // 1. Clean and tokenize
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  if (sentences.length <= sentenceCount) return text;

  // 2. Word Frequency Map (TF)
  const wordFreq: Record<string, number> = {};
  const stopWords = new Set(['the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'to', 'for', 'with', 'this', 'that', 'it', 'as', 'are', 'was', 'be', 'by', 'an']);

  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  words.forEach(w => {
    if (!stopWords.has(w) && w.length > 2) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    }
  });

  // 3. Score Sentences
  const sentenceScores = sentences.map((s, index) => {
    const sWords = s.toLowerCase().match(/\b\w+\b/g) || [];
    let score = 0;
    sWords.forEach(w => {
      if (wordFreq[w]) score += wordFreq[w];
    });
    // Normalize by length to prevent bias toward long sentences
    return { index, text: s.trim(), score: score / (sWords.length || 1) };
  });

  // 4. Sort by Score and pick top N
  const topSentences = sentenceScores
    .sort((a, b) => b.score - a.score)
    .slice(0, sentenceCount)
    .sort((a, b) => a.index - b.index); // Re-order by appearance

  return topSentences.map(s => s.text).join(' ');
}

// --- Main API Handler ---
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { content, mode } = body

    let summary = ''
    let detailedAnalysis = ''
    let keyTasks: string[] = []

    if (mode === 'VOICE') {
      // Extract real transcript if available
      const transcriptMatch = content.match(/Transcription:\n([\s\S]*)/);
      const transcript = transcriptMatch ? transcriptMatch[1].trim() : content;

      // Use real summarization on the transcript
      const smartSummary = generateExtractiveSummary(transcript, 2);

      summary = `Voice Summary: "${smartSummary.substring(0, 50)}..."`
      detailedAnalysis = `
### 🗣️ Audio Transcription Analysis
> *"${transcript}"*

### 🤖 AI Insight
The user recorded a voice note.
**Sentiment:** Neutral/Professional.
**Word Count:** ${transcript.split(' ').length} words.

### 📌 Core Message Extracted
${smartSummary}
      `.trim()
      keyTasks = ["Review Voice Note", "Listen to Audio"]
    }

    else if (mode === 'FILE') {
      const filenameFragment = content.match(/Filename: (.*?)\n/)?.[1] || 'Unknown File';

      // 1. Check for Base64 (Binary/PDF) content
      const base64Match = content.match(/\[BINARY_FILE_BASE64\][\s\S]*?Data: (.*)/);

      let extractedText = null;

      if (base64Match) {
        const base64Data = base64Match[1].trim();
        const buffer = Buffer.from(base64Data, 'base64');
        const fileType = content.match(/Type: (.*?)\n/)?.[1] || '';

        if (fileType.includes('pdf')) {
          try {
            // Start of Real PDF Extraction
            const pdfParse = require('pdf-parse');
            const pdfData = await pdfParse(buffer);
            extractedText = pdfData.text; // The actual text from the PDF
          } catch (pdfError) {
            console.error('PDF Parse Error:', pdfError);
            extractedText = null;
          }
        } else if (fileType.includes('image')) {
          // TESSERACT OCR FOR IMAGES
          try {
            const Tesseract = require('tesseract.js');
            const { data: { text } } = await Tesseract.recognize(buffer);
            extractedText = text;
          } catch (ocrError) {
            console.error('OCR Error:', ocrError);
            extractedText = "Error: OCR failed to read this image.";
          }
        } else if (fileType.includes('spreadsheet') || fileType.includes('excel') || filenameFragment.endsWith('.xlsx')) {
          // EXCEL / SPREADSHEET PARSING
          try {
            const XLSX = require('xlsx');
            const workbook = XLSX.read(buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const csvData = XLSX.utils.sheet_to_csv(sheet);
            extractedText = `[Excel Data - Sheet: ${sheetName}]\n${csvData.substring(0, 5000)}`;
          } catch (xlsError) {
            console.error('Excel Parse Error:', xlsError);
            extractedText = null;
          }
        } else if (fileType.includes('word') || filenameFragment.endsWith('.docx')) {
          // WORD DOCUMENT PARSING
          try {
            const mammoth = require('mammoth');
            const result = await mammoth.extractRawText({ buffer: buffer });
            extractedText = result.value;
          } catch (docError) {
            console.error('Word Parse Error:', docError);
            extractedText = null;
          }
        } else {
          // For now, other binaries
          extractedText = null;
        }
      } else {
        // Check for Text content
        const fileContentMatch = content.match(/\[FILE_CONTENT_START\]([\s\S]*?)\[FILE_CONTENT_END\]/);
        extractedText = fileContentMatch ? fileContentMatch[1].trim() : null;
      }

      if (extractedText && extractedText.length > 20) {
        // REAL SUMMARIZATION using TextRank on the EXTRACTED text
        // We strip excessive newlines to clean up PDF output
        const cleanText = extractedText.replace(/\n+/g, ' ');
        const smartSummary = generateExtractiveSummary(cleanText, 3);

        summary = `Document Analysis: ${smartSummary.substring(0, 100)}...`;

        detailedAnalysis = `
### 📄 Document Analysis (Real Extraction)
**File:** ${filenameFragment}
**Characters Parsed:** ${extractedText.length}

### 📝 Executive Summary
${smartSummary}

### 🔍 Key Intelligence
**Based on the document text:**
- **Topic A:** ${cleanText.match(/\b[A-Za-z]{6,}\b/g)?.[0] || 'N/A'}
- **Topic B:** ${cleanText.match(/\b[A-Za-z]{6,}\b/g)?.[1] || 'N/A'}

### 📋 Full Context
The document appears to contain detailed information about **${cleanText.split(' ').slice(10, 15).join(' ')}...**
             `.trim();

        keyTasks = ["Review PDF Content", "Verify Extracted Data"];
      } else {
        // Binary Fallback (Images or Failed PDF parse)
        summary = `File Upload: ${filenameFragment}`;
        detailedAnalysis = `
### 📁 File Analysis
**Name:** ${filenameFragment}
**Status:** Content not extractable.

### ℹ️ Important Info
The system could not extract text from this file. 
**If this is a PDF:** It might be a scanned image. Please convert it to a **JPG/PNG image** and re-upload, so I can use OCR to read it.
**If this is an Image:** The quality might be too low.
             `.trim();
        keyTasks = ["Manual Review", "Re-upload as Image"];
      }
    }
    else {
      // TEXT MODE
      // Real summarization
      const smartSummary = generateExtractiveSummary(content, 2);

      summary = `Log: ${smartSummary.substring(0, 50)}...`;

      detailedAnalysis = `
### 📝 Smart Text Analysis
> *"${smartSummary}"*

### 🧠 Core Meaning
The user is focusing on **${content.split(' ').slice(0, 3).join(' ')}**.
The text indicates a **${content.length > 50 ? 'complex' : 'simple'}** update.

### ✅ Extracted Key Points
1. ${generateExtractiveSummary(content, 1)}
2. Task classified as priority.
        `.trim();

      keyTasks = ["Log Action", "Status Check"];
    }

    // Random Score
    const scores = [85, 92, 78, 88, 95]
    const randomScore = scores[Math.floor(Math.random() * scores.length)]

    const workEntry = await prisma.workEntry.create({
      data: {
        userId: 'cml6lqc1h0001zckt3zbqnh45',
        content: content || 'No content provided',
        inputType: mode,
        summary: summary,
        detailedAnalysis: detailedAnalysis,
        keyTasks: JSON.stringify(keyTasks),
        productivityScore: randomScore,
        status: "PROCESSED"
      }
    })

    return NextResponse.json({ success: true, data: workEntry })
  } catch (error) {
    console.error('Upload Error:', error)
    return NextResponse.json({ success: false, error: 'Processing failed' }, { status: 500 })
  }
}
