/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { 
  Video, 
  Upload, 
  Sparkles, 
  Copy, 
  Check, 
  RefreshCw, 
  FileVideo, 
  Layout, 
  Zap,
  MessageSquareQuote,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

type AppFunction = 'style-transfer' | 'catchy-gen';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppFunction>('style-transfer');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Files state
  const [refVideo, setRefVideo] = useState<File | null>(null);
  const [targetVideo, setTargetVideo] = useState<File | null>(null);
  const [catchyVideo, setCatchyVideo] = useState<File | null>(null);

  // Previews
  const [refPreview, setRefPreview] = useState<string | null>(null);
  const [targetPreview, setTargetPreview] = useState<string | null>(null);
  const [catchyPreview, setCatchyPreview] = useState<string | null>(null);

  const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: 'ref' | 'target' | 'catchy') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setError("Vui lòng tải lên tệp video.");
      return;
    }

    const url = URL.createObjectURL(file);
    if (type === 'ref') {
      setRefVideo(file);
      setRefPreview(url);
    } else if (type === 'target') {
      setTargetVideo(file);
      setTargetPreview(url);
    } else {
      setCatchyVideo(file);
      setCatchyPreview(url);
    }
    setError(null);
  };

  const generateDescription = async () => {
    setLoading(true);
    setError(null);
    setResult("");

    try {
      const model = "gemini-3-flash-preview";
      
      if (activeTab === 'style-transfer') {
        if (!refVideo || !targetVideo) {
          throw new Error("Vui lòng tải lên cả video gốc và video mục tiêu.");
        }

        const refBase64 = await fileToDataURL(refVideo);
        const targetBase64 = await fileToDataURL(targetVideo);

        const prompt = `
          Bạn là một "phù thủy" content TikTok và chuyên gia bất động sản hàng đầu tại Việt Nam, nổi tiếng với những video triệu view có lối dẫn dắt cực kỳ duyên dáng, hài hước và "bắt trend".
          Tôi sẽ cung cấp cho bạn 2 video.
          Video 1: Video gốc (viral) - Đây là "linh hồn" và phong cách mà tôi muốn bạn học hỏi.
          Video 2: Video mục tiêu - Đây là căn nhà/căn hộ tôi đang muốn "chốt đơn".

          Nhiệm vụ của bạn:
          1. **Phân tích "DNA" của Video 1**: Không chỉ là từ ngữ, mà là nhịp điệu, cách đặt vấn đề, các câu đùa đặc trưng, và cách họ tạo ra sự tò mò.
          2. **Phân tích Nội dung Video 2**: Ghi lại từng chi tiết từ phòng khách, bếp, ban công đến nhà vệ sinh theo đúng trình tự thời gian.
          3. **Sáng tạo Kịch bản mới cho Video 2**:
             - **Mở đầu (The Hook)**: Phải cực kỳ ấn tượng và hài hước. Sử dụng các lời chào đa dạng, "lầy lội" như: "Hế lô các bà vợ quốc dân của tui", "Chào mấy bà yêu đang đi tìm tổ ấm nè", "Hế lô các tình yêu, lại là tui và những căn nhà cực phẩm đây",... Tuyệt đối không lặp lại và không dùng văn mẫu khô khan.
             - **Thân bài**: Dẫn dắt người xem đi qua từng ngóc ngách của căn nhà theo đúng trình tự video. Dùng ngôn ngữ hình ảnh mạnh mẽ, ví dụ: "Bếp này mà nấu cơm thì chồng chỉ có nước mê mệt", "Ban công này chill hết nấc, tối tối làm ly vang thì đúng bài",...
             - **Phong cách**: Giữ nguyên cái "chất" của Video 1 nhưng áp dụng linh hoạt vào nội dung Video 2. Sử dụng từ lóng, teencode nhẹ nhàng, và các trend TikTok mới nhất (ví dụ: "đúng nhận sai cãi", "flex", "over hợp",...).
             - **Kết bài**: Kêu gọi hành động (CTA) một cách duyên dáng, không ép buộc.
          
          Yêu cầu quan trọng:
          - Kịch bản phải khớp hoàn toàn với thời lượng và diễn biến trong Video 2 để tôi có thể khớp phụ đề.
          - Ngôn ngữ: Tiếng Việt 100%, tự nhiên như lời nói, có nhịp điệu.
          - Tính trung thực: Phải mô tả đúng những gì thấy trong video, nhưng biết cách "nâng tầm" ưu điểm.
        `;

        const response = await genAI.models.generateContent({
          model,
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { data: refBase64.split(',')[1], mimeType: refVideo.type } },
                { inlineData: { data: targetBase64.split(',')[1], mimeType: targetVideo.type } }
              ]
            }
          ]
        });

        setResult(response.text || "Không thể tạo mô tả.");
      } else {
        if (!catchyVideo) {
          throw new Error("Vui lòng tải lên video mục tiêu.");
        }

        const catchyBase64 = await fileToDataURL(catchyVideo);

        const prompt = `
          Bạn là một chuyên gia sáng tạo nội dung TikTok (Content Creator) hàng đầu trong lĩnh vực bất động sản tại Việt Nam, nổi tiếng với những kịch bản "triệu view" cực kỳ duyên dáng, hài hước và "bắt trend".
          Tôi sẽ cung cấp cho bạn một video về căn hộ/nhà cho thuê.

          Nhiệm vụ của bạn:
          1. **Phân tích video chi tiết**: Ghi lại trình tự xuất hiện của các không gian (phòng khách, bếp, phòng ngủ, view cửa sổ,...) để kịch bản khớp hoàn toàn với hình ảnh.
          2. **Sáng tạo kịch bản "thần thánh"**:
             - **Lời chào (The Hook)**: Phải cực kỳ "cuốn" và đa dạng để không bị đánh dấu spam. Ví dụ: "Hế lô các bà vợ của tui", "Chào mấy bà yêu đang tìm tổ ấm nè", "Hế lô các tình yêu, lại là tui và những căn nhà cực phẩm đây",... Tuyệt đối không dùng văn mẫu khô khan.
             - **Nội dung chính**: Mô tả trung thực nhưng biết cách "nâng tầm" ưu điểm của căn nhà. Dùng ngôn ngữ hình ảnh mạnh mẽ, gần gũi, như đang tâm sự với người xem. Ví dụ: "Cái bếp này mà nấu cơm thì chồng chỉ có nước mê mệt", "Ban công này chill hết nấc, tối tối làm ly vang thì đúng bài",...
             - **Yếu tố Viral**: Sử dụng các từ lóng, teencode nhẹ nhàng và các trend TikTok mới nhất (ví dụ: "đúng nhận sai cãi", "flex", "over hợp", "kiếp nạn thứ 82",...). Thêm thắt các yếu tố hài hước, duyên dáng.
             - **Kết bài**: Kêu gọi hành động (CTA) một cách tự nhiên, không ép buộc.
          
          Yêu cầu quan trọng:
          - Kịch bản phải khớp hoàn toàn với trình tự hình ảnh trong video để tôi có thể làm phụ đề (subtitles).
          - Ngôn ngữ: Tiếng Việt 100%, giọng văn như đang nói chuyện trực tiếp, có nhịp điệu và cảm xúc.
          - Tính trung thực: Phải phản ánh đúng những gì có trong video, không nói quá đà gây mất uy tín.
        `;

        const response = await genAI.models.generateContent({
          model,
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { data: catchyBase64.split(',')[1], mimeType: catchyVideo.type } }
              ]
            }
          ]
        });

        setResult(response.text || "Không thể tạo mô tả.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Đã có lỗi xảy ra khi xử lý video.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Zap size={24} fill="currentColor" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AI Bất Động Sản</h1>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-gray-500">
            <span className="text-blue-600">Thùy Ngân Edition</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex p-1 bg-gray-100 rounded-2xl mb-8 w-fit mx-auto sm:mx-0">
          <button
            onClick={() => { setActiveTab('style-transfer'); setResult(""); setError(null); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'style-transfer' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <RefreshCw size={18} />
            Học phong cách
          </button>
          <button
            onClick={() => { setActiveTab('catchy-gen'); setResult(""); setError(null); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'catchy-gen' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Sparkles size={18} />
            Tạo mô tả "Cuốn"
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-5 space-y-6">
            <AnimatePresence mode="wait">
              {activeTab === 'style-transfer' ? (
                <motion.div 
                  key="style"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Reference Video */}
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <FileVideo size={18} className="text-blue-500" />
                      Video gốc (Viral)
                    </label>
                    <div className="relative group">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleFileChange(e, 'ref')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className={`aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                        refPreview ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200 group-hover:border-blue-300 bg-gray-50'
                      }`}>
                        {refPreview ? (
                          <video src={refPreview} className="w-full h-full object-cover rounded-2xl" controls />
                        ) : (
                          <>
                            <Upload className="text-gray-400 mb-2 group-hover:scale-110 transition-transform" size={32} />
                            <p className="text-xs font-medium text-gray-500">Tải lên video viral</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Target Video */}
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Video size={18} className="text-blue-500" />
                      Video của bạn
                    </label>
                    <div className="relative group">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleFileChange(e, 'target')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className={`aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                        targetPreview ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200 group-hover:border-blue-300 bg-gray-50'
                      }`}>
                        {targetPreview ? (
                          <video src={targetPreview} className="w-full h-full object-cover rounded-2xl" controls />
                        ) : (
                          <>
                            <Upload className="text-gray-400 mb-2 group-hover:scale-110 transition-transform" size={32} />
                            <p className="text-xs font-medium text-gray-500">Tải lên video cần mô tả</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="catchy"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
                >
                  <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <Video size={18} className="text-blue-500" />
                    Video của bạn
                  </label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileChange(e, 'catchy')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                      catchyPreview ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200 group-hover:border-blue-300 bg-gray-50'
                    }`}>
                      {catchyPreview ? (
                        <video src={catchyPreview} className="w-full h-full object-cover rounded-2xl" controls />
                      ) : (
                        <>
                          <Upload className="text-gray-400 mb-2 group-hover:scale-110 transition-transform" size={32} />
                          <p className="text-xs font-medium text-gray-500">Tải lên video của bạn</p>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={generateDescription}
              disabled={loading}
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg ${
                loading 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-blue-200'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={24} />
                  Đang phân tích video...
                </>
              ) : (
                <>
                  <Sparkles size={24} />
                  Tạo mô tả ngay
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-sm animate-pulse">
                <AlertCircle size={20} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Result Section */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm h-full min-h-[400px] flex flex-col">
              <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                <h2 className="font-bold flex items-center gap-2">
                  <MessageSquareQuote size={20} className="text-blue-500" />
                  Kết quả mô tả
                </h2>
                {result && (
                  <button
                    onClick={copyToClipboard}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500 flex items-center gap-2 text-sm font-medium"
                  >
                    {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                    {copied ? 'Đã chép' : 'Sao chép'}
                  </button>
                )}
              </div>
              <div className="p-6 flex-1 relative">
                {!result && !loading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                      <Layout size={32} />
                    </div>
                    <p className="text-sm">Tải video lên và nhấn nút để bắt đầu tạo mô tả thần thánh!</p>
                  </div>
                )}
                {loading && (
                  <div className="space-y-4">
                    <div className="h-4 bg-gray-100 rounded-full w-3/4 animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded-full w-full animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded-full w-5/6 animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded-full w-2/3 animate-pulse" />
                  </div>
                )}
                {result && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="whitespace-pre-wrap text-gray-700 leading-relaxed font-medium"
                  >
                    {result}
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-8 border-t border-gray-100 text-center">
        <p className="text-gray-400 text-sm font-medium">
          Bản quyền thuộc về Thùy Ngân
        </p>
      </footer>
    </div>
  );
}
