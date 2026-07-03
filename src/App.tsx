import React, { useState, useEffect } from 'react';
import { ActiveMode, NodeId, NetworkNode } from './types';
import { INITIAL_NODES } from './data';
import TeacherGuide from './components/TeacherGuide';
import DeviceDetail from './components/DeviceDetail';
import NetworkTopology from './components/NetworkTopology';
import { 
  Network, 
  Tv, 
  Send, 
  RotateCcw, 
  Wifi, 
  Eye, 
  EyeOff, 
  Info, 
  Sliders, 
  BookOpen, 
  Check, 
  HelpCircle,
  Maximize2
} from 'lucide-react';

export default function App() {
  // Application Toggles & Visual Configs
  const [activeMode, setActiveMode] = useState<ActiveMode>('hub');
  const [sourceNode, setSourceNode] = useState<NodeId>('pcA');
  const [destNode, setDestNode] = useState<NodeId>('pcC');
  const [isApEnabled, setIsApEnabled] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showConnections, setShowConnections] = useState<boolean>(true);
  const [animationSpeed, setAnimationSpeed] = useState<number>(1); // 0.5, 1, 2
  const [showTeacherGuide, setShowTeacherGuide] = useState<boolean>(true);

  // Simulation Status
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [animationTrigger, setAnimationTrigger] = useState<number>(0);

  // Interactive details card status
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);

  // Handle constraints when changing modes
  const handleModeChange = (mode: ActiveMode) => {
    if (isSimulating) return;
    setActiveMode(mode);
    setSelectedNode(null);

    // Pedagogical defaults depending on mode
    if (mode === 'router') {
      // In router mode, let's communicate with external server out of LAN
      setSourceNode('pcA');
      setDestNode('server');
    } else if (mode === 'ap') {
      // AP mode default: phone sending to local PC B
      setIsApEnabled(true);
      setSourceNode('smartphone');
      setDestNode('pcB');
    } else {
      // Hub or Switch: Local LAN nodes
      setSourceNode('pcA');
      setDestNode('pcC');
      if (destNode === 'server') {
        setDestNode('pcC');
      }
    }
  };

  // Direct Quick actions from Teacher's guide presets
  const handlePresetSimulation = (mode: ActiveMode, src: NodeId, dest: NodeId, enableAp: boolean) => {
    if (isSimulating) return;
    
    // Set configuration
    setActiveMode(mode);
    setSourceNode(src);
    setDestNode(dest);
    setIsApEnabled(enableAp);
    setSelectedNode(null);

    // Fire simulation immediately in next tick
    setTimeout(() => {
      setIsSimulating(true);
      setAnimationTrigger(prev => prev + 1);
    }, 150);
  };

  // Start Packet Simulation
  const handleStartSimulation = () => {
    if (isSimulating) return;

    // Validate configuration
    if (sourceNode === destNode) {
      alert("Thiết bị gửi và nhận không thể trùng nhau!");
      return;
    }

    if (destNode === 'smartphone' && !isApEnabled) {
      alert("Điện thoại không có sóng Wi-Fi! Vui lòng bật Access Point (AP).");
      return;
    }

    if (sourceNode === 'smartphone' && !isApEnabled) {
      alert("Điện thoại đang mất kết nối! Vui lòng bật Access Point (AP) để gửi dữ liệu.");
      return;
    }

    setIsSimulating(true);
    setAnimationTrigger(prev => prev + 1);
  };

  // Reset Simulation State
  const handleResetSimulation = () => {
    setIsSimulating(false);
    setAnimationTrigger(0);
    // Refresh states and revert to defaults
    handleModeChange(activeMode);
  };

  // Keep responsive focus on screen projector height
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11' || e.key === 'f11') {
        // can be useful for teacher reminder
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800" id="main-app-container">
      {/* 1. Classroom Optimized Top Header */}
      <header className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-b border-slate-800 shadow-lg px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" id="app-header">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="bg-indigo-600 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full text-indigo-100 flex items-center gap-1 shadow-inner">
              <Tv className="w-3.5 h-3.5" /> Công cụ giảng dạy
            </span>
            <span className="text-xs text-indigo-300 font-semibold">Tin học 12 - Bài 3: Thiết bị mạng thông dụng</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-1 text-slate-50 flex items-center gap-2" id="app-title">
            <Network className="text-indigo-400 w-7 h-7 shrink-0" />
            Mô Phỏng Hoạt Động Của Các Thiết Bị Mạng
          </h1>
        </div>

        {/* Outer Quick Controls */}
        <div className="flex items-center gap-3 w-full sm:w-auto self-end sm:self-center justify-end" id="header-actions">
          <button
            onClick={() => setShowTeacherGuide(!showTeacherGuide)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
              showTeacherGuide 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                : 'bg-white text-indigo-950 border border-slate-200 hover:bg-slate-50'
            }`}
            id="btn-toggle-guide"
          >
            <BookOpen className="w-4 h-4" />
            {showTeacherGuide ? 'Ẩn Lời Dẫn Sư Phạm' : 'Hiện Lời Dẫn Sư Phạm'}
          </button>
        </div>
      </header>

      {/* 2. Main Teaching Workspace Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden" id="main-workspace-grid">
        
        {/* Left Side: Teacher pedagogy scripts & presets */}
        {showTeacherGuide && (
          <div className="lg:col-span-4 xl:col-span-3 border-r border-slate-200 h-full overflow-hidden" id="sidebar-guide">
            <TeacherGuide 
              isVisible={showTeacherGuide} 
              onClose={() => setShowTeacherGuide(false)}
              onPresetSimulation={handlePresetSimulation}
            />
          </div>
        )}

        {/* Right Side: Visual Canvas & Cockpit */}
        <div className={`${showTeacherGuide ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'} p-6 flex flex-col gap-6 overflow-y-auto h-full bg-slate-50`} id="simulation-view">
          
          {/* Active Device Mode Selector Bar */}
          <div className="bg-white border border-slate-200 p-3 rounded-2xl shadow-sm" id="mode-selector-container">
            <div className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2 px-2 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-500" />
              <span>Bước 1: Chọn thiết bị mạng cần phân tích</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2" id="mode-buttons-grid">
              <button
                onClick={() => handleModeChange('hub')}
                disabled={isSimulating}
                className={`py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1 border-2 text-center ${
                  activeMode === 'hub'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-md transform scale-[1.02]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent hover:border-slate-300 disabled:opacity-50'
                }`}
                id="mode-btn-hub"
              >
                <span className="text-md leading-none">📢 Chế độ HUB</span>
                <span className="text-[10px] font-medium opacity-90">(Bộ tập trung - Lớp 1)</span>
              </button>

              <button
                onClick={() => handleModeChange('switch')}
                disabled={isSimulating}
                className={`py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1 border-2 text-center ${
                  activeMode === 'switch'
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md transform scale-[1.02]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent hover:border-slate-300 disabled:opacity-50'
                }`}
                id="mode-btn-switch"
              >
                <span className="text-md leading-none">⚡ Chế độ SWITCH</span>
                <span className="text-[10px] font-medium opacity-90">(Bộ chuyển mạch - Lớp 2)</span>
              </button>

              <button
                onClick={() => handleModeChange('router')}
                disabled={isSimulating}
                className={`py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1 border-2 text-center ${
                  activeMode === 'router'
                    ? 'bg-rose-600 text-white border-rose-700 shadow-md transform scale-[1.02]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent hover:border-slate-300 disabled:opacity-50'
                }`}
                id="mode-btn-router"
              >
                <span className="text-md leading-none">🧭 Chế độ ROUTER</span>
                <span className="text-[10px] font-medium opacity-90">(Bộ định tuyến - Lớp 3)</span>
              </button>

              <button
                onClick={() => handleModeChange('ap')}
                disabled={isSimulating}
                className={`py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1 border-2 text-center ${
                  activeMode === 'ap'
                    ? 'bg-purple-600 text-white border-purple-700 shadow-md transform scale-[1.02]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent hover:border-slate-300 disabled:opacity-50'
                }`}
                id="mode-btn-ap"
              >
                <span className="text-md leading-none">📶 ACCESS POINT</span>
                <span className="text-[10px] font-medium opacity-90">(Thu phát không dây)</span>
              </button>
            </div>
          </div>

          {/* Interactive Topology Visualizer */}
          <NetworkTopology 
            activeMode={activeMode}
            sourceNode={sourceNode}
            destNode={destNode}
            isApEnabled={isApEnabled}
            showLabels={showLabels}
            showConnections={showConnections}
            animationSpeed={animationSpeed}
            isSimulating={isSimulating}
            onSimulationFinished={() => setIsSimulating(false)}
            onSelectNodes={(src, dest) => {
              setSourceNode(src);
              setDestNode(dest);
            }}
            onHoverNode={setHoveredNode}
            animationTrigger={animationTrigger}
          />

          {/* Core App Cockpit: Endpoints Selection, Toggles, Speeds */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5" id="cockpit-container">
            
            {/* Left Box: Endpoints selector & Action triggers (7 cols) */}
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4 justify-between" id="endpoints-box">
              <div className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                <span>Bước 2: Chọn tham số truyền thông tin</span>
              </div>

              {/* Source/Dest selector cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="selectors-grid">
                {/* Source Selection Card */}
                <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl flex flex-col gap-1.5" id="source-select-card">
                  <label className="text-xs font-black text-blue-700 uppercase tracking-wide">
                    📤 Thiết bị gửi (Source)
                  </label>
                  <select
                    value={sourceNode}
                    onChange={(e) => setSourceNode(e.target.value as NodeId)}
                    disabled={isSimulating}
                    className="w-full bg-white border border-blue-200 text-blue-950 font-bold py-2.5 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    id="select-source"
                  >
                    {INITIAL_NODES.filter(n => n.id !== 'hub_switch' && n.id !== 'ap' && n.id !== 'server').map(node => {
                      const isDisabled = node.id === 'smartphone' && !isApEnabled;
                      return (
                        <option 
                          key={node.id} 
                          value={node.id}
                          disabled={isDisabled}
                        >
                          {node.label} {isDisabled ? '(Wi-Fi tắt)' : `[IP: ${node.ip}]`}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Destination Selection Card */}
                <div className="bg-emerald-50/50 border border-emerald-100 p-3.5 rounded-xl flex flex-col gap-1.5" id="dest-select-card">
                  <label className="text-xs font-black text-emerald-700 uppercase tracking-wide">
                    📥 Thiết bị nhận (Destination)
                  </label>
                  <select
                    value={destNode}
                    onChange={(e) => setDestNode(e.target.value as NodeId)}
                    disabled={isSimulating}
                    className="w-full bg-white border border-emerald-200 text-emerald-950 font-bold py-2.5 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    id="select-dest"
                  >
                    {activeMode === 'router' ? (
                      <option value="server">Máy chủ Web ngoài [IP: 8.8.8.8]</option>
                    ) : (
                      INITIAL_NODES.filter(n => n.id !== 'hub_switch' && n.id !== 'ap' && n.id !== 'server' && n.id !== sourceNode).map(node => {
                        const isDisabled = node.id === 'smartphone' && !isApEnabled;
                        return (
                          <option 
                            key={node.id} 
                            value={node.id}
                            disabled={isDisabled}
                          >
                            {node.label} {isDisabled ? '(Wi-Fi tắt)' : `[IP: ${node.ip}]`}
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>
              </div>

              {/* Action Buttons: Play simulation, reset */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2" id="action-buttons">
                <button
                  onClick={handleStartSimulation}
                  disabled={isSimulating}
                  className={`flex-1 py-4 px-6 rounded-xl font-black text-base flex items-center justify-center gap-2 transition-all shadow ${
                    isSimulating
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]'
                  }`}
                  id="btn-send-data"
                >
                  <Send className="w-5 h-5 shrink-0" /> GỬI DỮ LIỆU MINH HỌA
                </button>

                <button
                  onClick={handleResetSimulation}
                  className="py-4 px-6 rounded-xl font-bold text-sm bg-slate-200 text-slate-700 hover:bg-slate-300 hover:text-slate-900 transition-colors flex items-center justify-center gap-2"
                  id="btn-reset"
                >
                  <RotateCcw className="w-4 h-4" /> Làm Lại
                </button>
              </div>
            </div>

            {/* Right Box: Display Toggles, Settings & Speed Controls (5 cols) */}
            <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4 justify-between" id="settings-box">
              <div className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <Sliders className="w-3.5 h-3.5 text-slate-600" />
                <span>Công cụ bổ trợ trình chiếu</span>
              </div>

              {/* Functional Toggles Grid */}
              <div className="grid grid-cols-2 gap-2" id="toggles-grid">
                {/* AP Wi-Fi Toggle */}
                <button
                  onClick={() => {
                    const nextVal = !isApEnabled;
                    setIsApEnabled(nextVal);
                    if (!nextVal && (sourceNode === 'smartphone' || destNode === 'smartphone')) {
                      // reset phone if it was endpoints
                      setSourceNode('pcA');
                      setDestNode('pcC');
                    }
                  }}
                  disabled={isSimulating}
                  className={`p-2.5 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    isApEnabled 
                      ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100/50' 
                      : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                  }`}
                  id="btn-toggle-ap"
                >
                  <Wifi className="w-4 h-4" />
                  {isApEnabled ? 'Wi-Fi: Đang Bật' : 'Wi-Fi: Đang Tắt'}
                </button>

                {/* Show/Hide IP MAC Annotations */}
                <button
                  onClick={() => setShowLabels(!showLabels)}
                  className={`p-2.5 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    showLabels 
                      ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/50' 
                      : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                  }`}
                  id="btn-toggle-labels"
                >
                  {showLabels ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  {showLabels ? 'Chú thích: Đang Hiện' : 'Chú thích: Đang Ẩn'}
                </button>

                {/* Show/Hide physical wire lines representation */}
                <button
                  onClick={() => setShowConnections(!showConnections)}
                  className={`p-2.5 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    showConnections 
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/50' 
                      : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                  }`}
                  id="btn-toggle-connections"
                >
                  <Network className="w-4 h-4" />
                  {showConnections ? 'Đường truyền: Hiện' : 'Đường truyền: Ẩn'}
                </button>

                {/* Instruction Indicator / Trigger info */}
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex items-center justify-center gap-2 text-[11px] text-slate-500 text-center">
                  <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>Có thể nhấp trực tiếp thiết bị trên sơ đồ để chọn!</span>
                </div>
              </div>

              {/* Speed Adjustment Sliders/Buttons */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-3" id="speed-controls">
                <span className="text-xs font-bold text-slate-500">Tốc độ mô phỏng:</span>
                <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200" id="speed-btn-group">
                  <button
                    onClick={() => setAnimationSpeed(0.5)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                      animationSpeed === 0.5 ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    id="speed-btn-slow"
                  >
                    Chậm
                  </button>
                  <button
                    onClick={() => setAnimationSpeed(1)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                      animationSpeed === 1 ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    id="speed-btn-normal"
                  >
                    Thường
                  </button>
                  <button
                    onClick={() => setAnimationSpeed(2)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                      animationSpeed === 2 ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    id="speed-btn-fast"
                  >
                    Nhanh
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Device Profile Details card - populated interactively by clicking/hovering nodes or by current active mode */}
          <DeviceDetail 
            selectedNode={selectedNode || hoveredNode} 
            activeMode={activeMode}
          />
        </div>
      </main>

      {/* Classroom layout credit footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-4 px-6 text-center flex flex-col sm:flex-row items-center justify-between gap-2" id="app-footer">
        <p>Ứng dụng giáo dục trực quan 2D hỗ trợ giảng dạy môn Tin học phổ thông.</p>
        <p>© 2026 Học liệu số Tin học - Chủ đề Mạng máy tính và Internet</p>
      </footer>
    </div>
  );
}
