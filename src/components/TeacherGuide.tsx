import React, { useState } from 'react';
import { TEACHER_QUESTIONS } from '../data';
import { ActiveMode, NodeId } from '../types';
import { BookOpen, HelpCircle, ChevronDown, ChevronUp, PlayCircle } from 'lucide-react';

interface TeacherGuideProps {
  isVisible: boolean;
  onClose: () => void;
  onPresetSimulation: (mode: ActiveMode, source: NodeId, dest: NodeId, enableAp: boolean) => void;
}

export default function TeacherGuide({ isVisible, onClose, onPresetSimulation }: TeacherGuideProps) {
  const [openQuestionIndex, setOpenQuestionIndex] = useState<number | null>(0);

  if (!isVisible) return null;

  return (
    <div 
      className="bg-slate-50 border-r border-slate-200 h-full overflow-y-auto p-6 flex flex-col gap-6"
      id="teacher-guide-container"
    >
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <BookOpen className="text-indigo-600 w-6 h-6" id="guide-icon" />
          <h2 className="text-xl font-bold text-slate-800" id="guide-title">Lời Dẫn & Gợi Ý Sư Phạm</h2>
        </div>
        <button 
          onClick={onClose}
          className="text-sm font-medium px-3 py-1.5 bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 transition-colors"
          id="btn-hide-guide"
        >
          Ẩn Lời Dẫn
        </button>
      </div>

      {/* Target of the Lesson */}
      <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm" id="lesson-goals-card">
        <h3 className="text-md font-bold text-indigo-900 mb-2 flex items-center gap-1.5">
          🎯 Mục tiêu bài học
        </h3>
        <ul className="text-sm text-indigo-950 space-y-1.5 list-disc pl-5">
          <li>Hiểu và phân biệt rõ chức năng của <strong>Hub, Switch, Router và Access Point</strong>.</li>
          <li>Quan sát trực quan và so sánh luồng truyền dữ liệu (Flooding của Hub vs. Chuyển mạch của Switch).</li>
          <li>Biết vai trò trung gian định tuyến của Router và kết nối không dây của Access Point.</li>
        </ul>
      </div>

      {/* Quick Demo Presets */}
      <div className="flex flex-col gap-2" id="quick-presets-section">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          ⚡ Thiết lập nhanh bài giảng (Click để áp dụng)
        </h3>
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={() => onPresetSimulation('hub', 'pcA', 'pcC', true)}
            className="flex items-center justify-between text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50/50 transition-all group"
            id="preset-hub"
          >
            <div>
              <div className="text-sm font-bold text-slate-800">1. Minh họa chế độ Hub</div>
              <div className="text-xs text-slate-500">PC A gửi dữ liệu đến PC C (Gửi lan tỏa)</div>
            </div>
            <PlayCircle className="text-amber-500 w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={() => onPresetSimulation('switch', 'pcA', 'pcC', true)}
            className="flex items-center justify-between text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
            id="preset-switch"
          >
            <div>
              <div className="text-sm font-bold text-slate-800">2. Minh họa chế độ Switch</div>
              <div className="text-xs text-slate-500">PC A gửi dữ liệu đến PC C (Gửi trực tiếp)</div>
            </div>
            <PlayCircle className="text-blue-500 w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={() => onPresetSimulation('router', 'pcA', 'server', true)}
            className="flex items-center justify-between text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/50 transition-all group"
            id="preset-router"
          >
            <div>
              <div className="text-sm font-bold text-slate-800">3. Minh họa chế độ Router</div>
              <div className="text-xs text-slate-500">PC A truy cập Máy chủ ngoài Internet</div>
            </div>
            <PlayCircle className="text-emerald-500 w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={() => onPresetSimulation('ap', 'pcA', 'smartphone', true)}
            className="flex items-center justify-between text-left p-3 rounded-lg border border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50/50 transition-all group"
            id="preset-ap"
          >
            <div>
              <div className="text-sm font-bold text-slate-800">4. Minh họa Access Point</div>
              <div className="text-xs text-slate-500">PC A gửi tin đến Điện thoại di động (Wi-Fi)</div>
            </div>
            <PlayCircle className="text-purple-500 w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </div>

      {/* Suggested Questions Accordion */}
      <div className="flex flex-col gap-3" id="questions-accordion">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          ❓ Câu hỏi thảo luận gợi mở
        </h3>
        <div className="space-y-2">
          {TEACHER_QUESTIONS.map((item, index) => {
            const isOpen = openQuestionIndex === index;
            return (
              <div 
                key={index} 
                className={`border rounded-xl transition-all overflow-hidden ${
                  isOpen ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-white'
                }`}
                id={`q-item-${index}`}
              >
                <button
                  onClick={() => setOpenQuestionIndex(isOpen ? null : index)}
                  className="w-full text-left p-4 flex items-start gap-3 justify-between font-semibold text-slate-800 text-sm hover:bg-slate-50 transition-colors"
                  id={`q-btn-${index}`}
                >
                  <span className="flex-1 pr-2">{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="text-indigo-500 shrink-0 w-4 h-4 mt-0.5" />
                  ) : (
                    <ChevronDown className="text-slate-400 shrink-0 w-4 h-4 mt-0.5" />
                  )}
                </button>
                {isOpen && (
                  <div 
                    className="px-4 pb-4 text-xs text-slate-600 border-t border-slate-100 pt-3 leading-relaxed"
                    id={`q-ans-${index}`}
                  >
                    <div className="font-bold text-indigo-700 mb-1 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" /> Gợi ý trả lời cho GV:
                    </div>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Usage Tips for Projectors */}
      <div className="mt-auto bg-slate-100 p-4 rounded-xl border border-slate-200" id="projector-tips">
        <h4 className="text-xs font-bold text-slate-600 uppercase mb-1">💡 Mẹo trình chiếu lớp học</h4>
        <p className="text-xs text-slate-500 leading-normal">
          Bật chế độ Toàn màn hình của trình duyệt (phím F11) để có tầm nhìn lớn nhất trên máy chiếu hoặc tivi tương tác của lớp. Bạn có thể ẩn Chú thích để đố học sinh trước khi bắt đầu!
        </p>
      </div>
    </div>
  );
}
