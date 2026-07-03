import React from 'react';
import { DEVICE_INFOS } from '../data';
import { NetworkNode } from '../types';
import { Info, HelpCircle, Activity, ShieldCheck, Cpu } from 'lucide-react';

interface DeviceDetailProps {
  selectedNode: NetworkNode | null;
  activeMode: 'hub' | 'switch' | 'router' | 'ap';
}

export default function DeviceDetail({ selectedNode, activeMode }: DeviceDetailProps) {
  // If no node is clicked, we default to the active mode device
  const displayId = selectedNode 
    ? (selectedNode.id === 'hub_switch' ? activeMode : selectedNode.type)
    : activeMode;

  const info = DEVICE_INFOS[displayId] || DEVICE_INFOS[activeMode];

  return (
    <div 
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4"
      id="device-detail-card"
    >
      <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
        <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0" id="detail-icon-wrapper">
          <Cpu className="w-6 h-6" id="detail-icon" />
        </div>
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Chi tiết thiết bị</span>
          <h3 className="text-lg font-bold text-slate-800 leading-tight" id="detail-device-name">
            {info.vietnameseName}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Role & Function */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span>Vai trò chính trong mạng</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100" id="detail-role">
            {info.role}
          </p>
        </div>

        {/* Real life analogy */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
            <HelpCircle className="w-4 h-4 text-amber-500" />
            <span>Ví dụ ẩn dụ đời sống</span>
          </div>
          <p className="text-sm text-amber-900 bg-amber-50/50 p-3 rounded-xl border border-amber-100 font-medium leading-relaxed" id="detail-analogy">
            {info.analogy}
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
          <Info className="w-4 h-4 text-indigo-500" />
          <span>Nguyên lý hoạt động</span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed bg-indigo-50/10 p-3 rounded-xl border border-indigo-50" id="detail-how-it-works">
          {info.howItWorks}
        </p>
      </div>

      {/* Pros & Cons */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-purple-500" />
          <span>Đặc trưng Sư phạm</span>
        </div>
        <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-line leading-relaxed" id="detail-pros-cons">
          {info.prosCons}
        </div>
      </div>

      {selectedNode && (
        <div className="text-xs text-center text-slate-400 mt-2 italic" id="detail-selected-notice">
          Đang hiển thị thiết bị bạn vừa chọn: <strong>{selectedNode.label}</strong>. Nhấp vào khoảng trống để khôi phục mặc định.
        </div>
      )}
    </div>
  );
}
