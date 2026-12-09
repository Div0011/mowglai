"use client";

import { useRef } from "react";
import { Camera, Upload, X } from "lucide-react";

interface PhotoCaptureInputProps {
    label: string;
    value?: string;
    onChange: (dataUrl: string | undefined) => void;
    captureMode?: "user" | "environment";
    isDark: boolean;
    clickLabel: string;
    uploadLabel: string;
}

function compressImageToDataUrl(file: File, maxDim = 480): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read file"));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Invalid image"));
            img.onload = () => {
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * scale));
                const h = Math.max(1, Math.round(img.height * scale));
                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(String(reader.result));
                    return;
                }
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL("image/jpeg", 0.72));
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    });
}

export function PhotoCaptureInput({
    label,
    value,
    onChange,
    captureMode = "environment",
    isDark,
    clickLabel,
    uploadLabel,
}: PhotoCaptureInputProps) {
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const compressed = await compressImageToDataUrl(file);
            onChange(compressed);
        } catch {
            // Ignore malformed files
        }
        e.target.value = "";
    };

    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <div
            className={`rounded-xl border p-3 ${
                isDark ? "border-white/10 bg-white/[0.03]" : "border-black/10 bg-black/[0.02]"
            }`}
        >
            <div className="mb-2 flex items-center justify-between">
                <span className={`text-xs font-medium ${mutedCls}`}>{label}</span>
                {value && (
                    <button
                        type="button"
                        onClick={() => onChange(undefined)}
                        className={`inline-flex items-center gap-1 text-[11px] ${mutedCls} hover:opacity-80`}
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>

            {value ? (
                <div className="flex items-center gap-3">
                    <img
                        src={value}
                        alt={label}
                        className="h-16 w-16 rounded-xl object-cover border border-black/10"
                    />
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => cameraInputRef.current?.click()}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                                isDark
                                    ? "border-white/10 bg-white/[0.06]"
                                    : "border-black/10 bg-white"
                            }`}
                        >
                            <Camera className="h-3.5 w-3.5" />
                            {clickLabel}
                        </button>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                                isDark
                                    ? "border-white/10 bg-white/[0.06]"
                                    : "border-black/10 bg-white"
                            }`}
                        >
                            <Upload className="h-3.5 w-3.5" />
                            {uploadLabel}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            isDark
                                ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.09]"
                                : "border-black/10 bg-white hover:bg-black/[0.03]"
                        }`}
                    >
                        <Camera className="h-3.5 w-3.5" />
                        {clickLabel}
                    </button>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            isDark
                                ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.09]"
                                : "border-black/10 bg-white hover:bg-black/[0.03]"
                        }`}
                    >
                        <Upload className="h-3.5 w-3.5" />
                        {uploadLabel}
                    </button>
                </div>
            )}

            <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture={captureMode}
                onChange={handleFile}
                className="hidden"
            />
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
            />
        </div>
    );
}
