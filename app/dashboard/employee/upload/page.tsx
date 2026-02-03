'use client'

import { useState, useRef } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { UploadCloud, Mic, FileText, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function UploadPage() {
    const router = useRouter()
    const [content, setContent] = useState('')
    const [loading, setLoading] = useState(false)
    const [mode, setMode] = useState<'TEXT' | 'FILE' | 'VOICE'>('TEXT')

    // File Upload State
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    // Voice Recording State
    const [isRecording, setIsRecording] = useState(false)
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
    const [audioChunks, setAudioChunks] = useState<Blob[]>([])

    // Trigger File Input
    const handleFileBoxClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0])
        }
    }

    // Voice Logic
    const toggleRecording = async () => {
        if (isRecording) {
            // Stop Recording
            mediaRecorder?.stop()
            // Stop Speech Recognition
            if ((window as any).recognition) {
                (window as any).recognition.stop()
            }
            setIsRecording(false)
        } else {
            // Start Recording
            try {
                // 1. Audio Recording (for visual effect/future blob usage)
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                const recorder = new MediaRecorder(stream)
                const chunks: Blob[] = []

                recorder.ondataavailable = (e) => chunks.push(e.data)
                recorder.onstop = () => {
                    const blob = new Blob(chunks, { type: 'audio/webm' })
                    setAudioChunks(chunks)
                }

                recorder.start()
                setMediaRecorder(recorder)
                setIsRecording(true)

                // 2. Speech Recognition (Real Transcription)
                if ('webkitSpeechRecognition' in window) {
                    const SpeechRecognition = (window as any).webkitSpeechRecognition
                    const recognition = new SpeechRecognition()
                    recognition.continuous = true
                    recognition.interimResults = true

                    recognition.onresult = (event: any) => {
                        let transcript = ''
                        for (let i = event.resultIndex; i < event.results.length; ++i) {
                            transcript += event.results[i][0].transcript
                        }
                        // Store transcript in content state to show user
                        setContent(prev => prev + ' ' + transcript)
                    }

                    recognition.start()
                        ; (window as any).recognition = recognition
                } else {
                    console.warn('Speech Recognition not supported in this browser.')
                }

            } catch (err) {
                console.error('Mic error:', err)
                alert('Microphone access denied or not available.')
            }
        }
    }

    // Helper for Base64
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                // Remove data:type/xxx;base64, prefix
                resolve(result.split(',')[1]);
            };
            reader.onerror = error => reject(error);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (mode === 'FILE' && !selectedFile) {
            alert('Please select a file first.')
            return
        }
        if (mode === 'VOICE' && audioChunks.length === 0 && !isRecording) {
            alert('Please record a voice note first.')
            return
        }

        setLoading(true)

        try {
            let finalContent = content
            let finalMode = mode

            // Process File Content
            if (mode === 'FILE' && selectedFile) {
                // Extended support for code and text files
                const isTextFile = selectedFile.type.includes('text') ||
                    /\.(md|ts|tsx|js|jsx|json|py|java|c|cpp|h|css|html|xml|yaml|yml|log|txt|csv)$/i.test(selectedFile.name)

                if (isTextFile) {
                    const text = await selectedFile.text()
                    finalContent = `[FILE_CONTENT_START]\nFilename: ${selectedFile.name}\nType: ${selectedFile.type}\nContent:\n${text}\n[FILE_CONTENT_END]`
                } else if (selectedFile.name.endsWith('.pdf') || selectedFile.type === 'application/pdf') {
                    // PDF LOGIC: Check for Scan
                    try {
                        // Dynamically import PDF.js to avoid SSR issues
                        const pdfjsLib = await import('pdfjs-dist');
                        // Use unpkg for worker to ensure compatibility
                        pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

                        const arrayBuffer = await selectedFile.arrayBuffer();
                        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                        const page = await pdf.getPage(1);
                        const textContent = await page.getTextContent();

                        // Heuristic: Check for meaningful text
                        const textItems = textContent.items;
                        let hasText = false;
                        for (const item of textItems) {
                            if ('str' in item && item.str.trim().length > 0) {
                                hasText = true;
                                break;
                            }
                        }

                        const isScan = !hasText;
                        console.log(`PDF Analysis: ${isScan ? "Scan Detected (No Text)" : "Text Found"}`);

                        if (isScan) {
                            console.log("PDF Scan Detected (Client-Side). Converting to Image for OCR...");
                            const viewport = page.getViewport({ scale: 2.0 }); // High res for OCR
                            const canvas = document.createElement('canvas');
                            const context = canvas.getContext('2d');
                            canvas.height = viewport.height;
                            canvas.width = viewport.width;

                            if (context) {
                                await page.render({ canvasContext: context, viewport } as any).promise;
                                const imgData = canvas.toDataURL('image/jpeg', 0.85);
                                const base64Clean = imgData.split(',')[1];
                                // SEND AS IMAGE TYPE so Backend runs Tesseract
                                finalContent = `[BINARY_FILE_BASE64]\nFilename: ${selectedFile.name} (Scan)\nType: image/jpeg\nData: ${base64Clean}`;
                            } else {
                                throw new Error("Canvas context failed");
                            }
                        } else {
                            // Normal PDF
                            const base64String = await fileToBase64(selectedFile);
                            finalContent = `[BINARY_FILE_BASE64]\nFilename: ${selectedFile.name}\nType: application/pdf\nData: ${base64String}`;
                        }

                    } catch (pdfErr) {
                        console.error("Client-Side PDF Check Failed, falling back to raw upload:", pdfErr);
                        const base64String = await fileToBase64(selectedFile);
                        finalContent = `[BINARY_FILE_BASE64]\nFilename: ${selectedFile.name}\nType: ${selectedFile.type}\nData: ${base64String}`
                    }
                }
                else {
                    // Other Binaries (Images, Word, Excel)
                    const base64String = await fileToBase64(selectedFile);
                    finalContent = `[BINARY_FILE_BASE64]\nFilename: ${selectedFile.name}\nType: ${selectedFile.type}\nData: ${base64String}`
                }
            }

            // Process Voice Input
            // Process Voice Input
            if (mode === 'VOICE' && audioChunks.length > 0) {
                // If content was populated by SpeechRecognition, allow it. Fallback if empty.
                const transcript = content.trim() ? content : '(No speech detected)'
                finalContent = `[VOICE_NOTE]\nDuration: roughly ${audioChunks.length} seconds chunked\nTranscription:\n${transcript}`
            }

            const payload = {
                content: finalContent,
                mode: finalMode,
            }

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: JSON.stringify(payload),
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            if (!res.ok) throw new Error('Upload failed')

            const data = await res.json()
            console.log('AI Analysis:', data)
            alert('Work processed successfully! Check the Admin Dashboard.')
            router.push('/dashboard/employee')
        } catch (err) {
            console.error(err)
            alert('Failed to upload work. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <Link href="/dashboard/employee" className="flex items-center text-gray-400 hover:text-white mb-4">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
            </Link>

            <div>
                <h1 className="text-2xl font-bold text-white">Submit Daily Work</h1>
                <p className="text-gray-400">AI will analyze and summarize your input</p>
            </div>

            <div className="flex space-x-4 mb-6">
                <button
                    type="button"
                    onClick={() => setMode('TEXT')}
                    className={`flex-1 p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${mode === 'TEXT' ? 'bg-neon-blue/10 border-neon-blue text-neon-blue' : 'bg-dark-card border-white/10 text-gray-400 hover:bg-white/5'}`}
                >
                    <FileText className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">Text</span>
                </button>
                <button
                    type="button"
                    onClick={() => setMode('FILE')}
                    className={`flex-1 p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${mode === 'FILE' ? 'bg-neon-purple/10 border-neon-purple text-neon-purple' : 'bg-dark-card border-white/10 text-gray-400 hover:bg-white/5'}`}
                >
                    <UploadCloud className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">File Upload</span>
                </button>
                <button
                    type="button"
                    onClick={() => setMode('VOICE')}
                    className={`flex-1 p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${mode === 'VOICE' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-dark-card border-white/10 text-gray-400 hover:bg-white/5'}`}
                >
                    <Mic className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">Voice Note</span>
                </button>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Project</label>
                        <select className="w-full h-10 rounded-md border border-white/20 bg-dark-surface px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-neon-blue">
                            <option>AI Summarizer V1</option>
                            <option>Legacy Maintenance</option>
                            <option>Design System</option>
                        </select>
                    </div>

                    {mode === 'TEXT' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">What did you achieve today?</label>
                            <textarea
                                className="w-full min-h-[200px] rounded-md border border-white/20 bg-dark-surface px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-neon-blue"
                                placeholder="• Implemented authentication flow...&#10;• Fixed bug in database schema...&#10;• Meeting with design team..."
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    {mode === 'FILE' && (
                        <div
                            onClick={handleFileBoxClick}
                            className="border-2 border-dashed border-white/20 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors cursor-pointer"
                        >
                            <UploadCloud className={`h-10 w-10 mb-4 ${selectedFile ? 'text-neon-purple' : 'text-gray-400'}`} />
                            <p className="text-gray-300 font-medium">
                                {selectedFile ? selectedFile.name : 'Click to upload or drag and drop'}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">PDF, DOCX, XLSX (Max 10MB)</p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept=".pdf,.docx,.xlsx,.txt,.md,.js,.ts"
                            />
                        </div>
                    )}

                    {mode === 'VOICE' && (
                        <div className="flex flex-col items-center justify-center py-10 space-y-4">
                            <button
                                type="button"
                                onClick={toggleRecording}
                                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 animate-pulse scale-110 shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                            >
                                <Mic className={`h-8 w-8 ${isRecording ? 'text-white' : 'text-gray-400'}`} />
                            </button>
                            <p className={`text-sm font-medium ${isRecording ? 'text-red-400' : 'text-gray-300'}`}>
                                {isRecording ? 'Recording... Click to stop' : 'Click microphone to start'}
                            </p>
                            {audioChunks.length > 0 && !isRecording && (
                                <p className="text-xs text-neon-green">Recording saved!</p>
                            )}
                        </div>
                    )}

                    <Button type="submit" className="w-full neon-btn" isLoading={loading}>
                        Process with AI
                    </Button>
                </form>
            </Card>
        </div>
    )
}
