import React, { useEffect, useRef, useState } from 'react';
import { NetworkNode, NodeId, ActiveMode } from '../types';
import { INITIAL_NODES, CONNECTIONS } from '../data';
import { 
  Laptop, 
  Smartphone, 
  Radio, 
  Server, 
  Network, 
  Route, 
  Wifi, 
  ArrowRight, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Mail,
  Zap,
  WifiOff
} from 'lucide-react';

interface NetworkTopologyProps {
  activeMode: ActiveMode;
  sourceNode: NodeId;
  destNode: NodeId;
  isApEnabled: boolean;
  showLabels: boolean;
  showConnections: boolean;
  animationSpeed: number; // 1 = normal, 2 = fast, 0.5 = slow
  isSimulating: boolean;
  onSimulationFinished: () => void;
  onSelectNodes: (source: NodeId, dest: NodeId) => void;
  onHoverNode: (node: NetworkNode | null) => void;
  // Trigger animation event from parent
  animationTrigger: number;
}

// Coordinate Helpers for SVG Nodes
const NODE_COORDS: Record<NodeId, { x: number; y: number }> = {
  pcA: { x: 120, y: 380 },
  pcB: { x: 120, y: 250 },
  pcC: { x: 120, y: 120 },
  hub_switch: { x: 280, y: 250 },
  ap: { x: 280, y: 100 },
  smartphone: { x: 440, y: 100 },
  router: { x: 540, y: 250 },
  server: { x: 740, y: 250 }
};

interface Packet {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number; // 0 to 100
  type: 'data' | 'ack' | 'arp' | 'broadcast-reject';
  status: 'moving' | 'success' | 'rejected';
  targetNodeId: NodeId;
}

export default function NetworkTopology({
  activeMode,
  sourceNode,
  destNode,
  isApEnabled,
  showLabels,
  showConnections,
  animationSpeed,
  isSimulating,
  onSimulationFinished,
  onSelectNodes,
  onHoverNode,
  animationTrigger
}: NetworkTopologyProps) {
  
  // Animation local state
  const [activePackets, setActivePackets] = useState<Packet[]>([]);
  const [nodeStates, setNodeStates] = useState<Record<NodeId, 'idle' | 'active' | 'success' | 'failed'>>({
    pcA: 'idle',
    pcB: 'idle',
    pcC: 'idle',
    smartphone: 'idle',
    hub_switch: 'idle',
    ap: 'idle',
    router: 'idle',
    server: 'idle'
  });
  const [currentStepText, setCurrentStepText] = useState<string>('Chọn Thiết bị gửi, Thiết bị nhận và bấm "Gửi dữ liệu"');
  const [pulseWaves, setPulseWaves] = useState<number[]>([]);
  const [isDirectSelecting, setIsDirectSelecting] = useState<'source' | 'dest' | null>(null);

  const animationFrameRef = useRef<number | null>(null);
  const stepIndexRef = useRef<number>(0);
  const timerRef = useRef<any>(null);

  // Generate pulsing Wi-Fi wave rings
  useEffect(() => {
    if (!isApEnabled) {
      setPulseWaves([]);
      return;
    }
    const interval = setInterval(() => {
      setPulseWaves(prev => {
        const next = prev.map(w => w + 2).filter(w => w < 50);
        if (next.length === 0 || next[next.length - 1] > 15) {
          next.push(5);
        }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [isApEnabled]);

  // Handle direct node selection by clicking
  const handleNodeClick = (nodeId: NodeId) => {
    // Cannot select the central hardware, server (except in router mode), or AP itself as endpoints directly
    if (nodeId === 'hub_switch' || nodeId === 'ap') return;
    
    // Server is only selectable as destination in Router mode
    if (nodeId === 'server' && activeMode !== 'router') {
      alert("Chỉ có thể gửi dữ liệu đến Máy chủ Web ngoài Internet ở chế độ Router!");
      return;
    }

    // Smartphone is only selectable if AP is enabled
    if (nodeId === 'smartphone' && !isApEnabled) {
      alert("Vui lòng bật Access Point để điện thoại có tín hiệu kết nối!");
      return;
    }

    if (isSimulating) return;

    if (isDirectSelecting === 'source') {
      if (nodeId === destNode) {
        // Swap or ignore
        onSelectNodes(nodeId, sourceNode);
      } else {
        onSelectNodes(nodeId, destNode);
      }
      setIsDirectSelecting(null);
    } else if (isDirectSelecting === 'dest') {
      if (nodeId === sourceNode) {
        alert("Thiết bị gửi và thiết bị nhận không thể trùng nhau!");
      } else {
        onSelectNodes(sourceNode, nodeId);
      }
      setIsDirectSelecting(null);
    } else {
      // Direct click toggle: If clicked source, switch to selecting dest, etc.
      // Or by default, first click sets source, second click sets dest
      if (sourceNode === nodeId) {
        setIsDirectSelecting('source');
      } else if (destNode === nodeId) {
        setIsDirectSelecting('dest');
      } else {
        // Toggle source
        onSelectNodes(nodeId, destNode === nodeId ? sourceNode : destNode);
      }
    }
  };

  // Run simulation timeline
  useEffect(() => {
    if (animationTrigger === 0) return;
    
    // Stop any running animations
    if (timerRef.current) clearTimeout(timerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    
    runSimulationTimeline();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [animationTrigger]);

  const runSimulationTimeline = () => {
    // Reset all nodes to idle
    const resetNodes = {
      pcA: 'idle', pcB: 'idle', pcC: 'idle', smartphone: 'idle',
      hub_switch: 'idle', ap: 'idle', router: 'idle', server: 'idle'
    } as const;

    setNodeStates({ ...resetNodes, [sourceNode]: 'active' });
    setActivePackets([]);
    stepIndexRef.current = 0;

    // Simulation logic based on mode
    if (activeMode === 'hub') {
      simulateHub(resetNodes);
    } else if (activeMode === 'switch') {
      simulateSwitch(resetNodes);
    } else if (activeMode === 'router') {
      simulateRouter(resetNodes);
    } else if (activeMode === 'ap') {
      simulateAp(resetNodes);
    }
  };

  // 1. HUB SIMULATION
  const simulateHub = (initialStates: any) => {
    const srcCoord = NODE_COORDS[sourceNode];
    const hubCoord = NODE_COORDS['hub_switch'];

    // Phase 1: Sender -> Hub
    setCurrentStepText(`[Bước 1] ${sourceNode.toUpperCase()} gửi dữ liệu tới Hub trung tâm.`);
    animatePacket(
      { id: 'p1', fromX: srcCoord.x, fromY: srcCoord.y, toX: hubCoord.x, toY: hubCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'hub_switch' },
      () => {
        // Phase 2: Hub broadcasts to all ports
        setNodeStates({
          ...initialStates,
          hub_switch: 'active',
          [sourceNode]: 'idle'
        });
        setCurrentStepText(`[Bước 2] Hub nhận tín hiệu và PHÁT TÁN (flooding) ra tất cả các cổng còn lại.`);

        // Find all other local connections
        const targets: NodeId[] = ['pcA', 'pcB', 'pcC', 'router'];
        if (isApEnabled) targets.push('ap');

        // Remove source node
        const broadcastTargets = targets.filter(t => t !== sourceNode);
        const packets: Packet[] = broadcastTargets.map((targetId, idx) => {
          const destCoord = NODE_COORDS[targetId];
          return {
            id: `pb_${idx}`,
            fromX: hubCoord.x,
            fromY: hubCoord.y,
            toX: destCoord.x,
            toY: destCoord.y,
            progress: 0,
            type: targetId === destNode ? 'data' : 'broadcast-reject',
            status: 'moving',
            targetNodeId: targetId
          };
        });

        animatePackets(packets, () => {
          // Check results at each node
          const finalNodeStates = { ...initialStates, hub_switch: 'idle' };
          
          broadcastTargets.forEach(t => {
            if (t === destNode) {
              finalNodeStates[t] = 'success';
            } else if (t === 'ap' && destNode === 'smartphone') {
              // Access Point relays to smartphone
              finalNodeStates['ap'] = 'active';
            } else {
              finalNodeStates[t] = 'failed';
            }
          });
          setNodeStates(finalNodeStates);

          if (destNode === 'smartphone' && isApEnabled) {
            // AP relays wirelessly to Smartphone
            setCurrentStepText(`[Bước 3] Access Point nhận gói tin từ Hub và phát sóng không dây tới Điện thoại.`);
            const apCoord = NODE_COORDS['ap'];
            const phoneCoord = NODE_COORDS['smartphone'];
            animatePacket(
              { id: 'p_ap_phone', fromX: apCoord.x, fromY: apCoord.y, toX: phoneCoord.x, toY: phoneCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'smartphone' },
              () => {
                setNodeStates({
                  ...finalNodeStates,
                  ap: 'idle',
                  smartphone: 'success'
                });
                setCurrentStepText(`[Kết thúc] Điện thoại nhận thành công! Các máy khác (PC/Router) nhận dữ liệu thừa nhưng đã tự hủy bỏ.`);
                onSimulationFinished();
              }
            );
          } else {
            setCurrentStepText(`[Kết thúc] Máy nhận (${destNode.toUpperCase()}) hiển thị dấu (✓) chấp nhận. Các máy khác hiển thị (✗) hủy bỏ gói tin do sai địa chỉ nhận.`);
            onSimulationFinished();
          }
        });
      }
    );
  };

  // 2. SWITCH SIMULATION
  const simulateSwitch = (initialStates: any) => {
    const srcCoord = NODE_COORDS[sourceNode];
    const switchCoord = NODE_COORDS['hub_switch'];

    setCurrentStepText(`[Bước 1] ${sourceNode.toUpperCase()} gửi dữ liệu tới Switch trung tâm.`);
    animatePacket(
      { id: 'p1', fromX: srcCoord.x, fromY: srcCoord.y, toX: switchCoord.x, toY: switchCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'hub_switch' },
      () => {
        setNodeStates({
          ...initialStates,
          hub_switch: 'active',
          [sourceNode]: 'idle'
        });
        setCurrentStepText(`[Bước 2] Switch tra cứu bảng địa chỉ MAC và chỉ chuyển tiếp gói tin tới đúng cổng của máy đích.`);

        // Determine intermediate and final path
        let nextTarget: NodeId = destNode;
        if (destNode === 'smartphone') {
          nextTarget = 'ap';
        }

        const nextCoord = NODE_COORDS[nextTarget];
        animatePacket(
          {
            id: 'p2',
            fromX: switchCoord.x,
            fromY: switchCoord.y,
            toX: nextCoord.x,
            toY: nextCoord.y,
            progress: 0,
            type: 'data',
            status: 'moving',
            targetNodeId: nextTarget
          },
          () => {
            if (destNode === 'smartphone') {
              setNodeStates({
                ...initialStates,
                ap: 'active'
              });
              setCurrentStepText(`[Bước 3] Access Point nhận tín hiệu có dây từ Switch và chuyển phát Wi-Fi tới Điện thoại.`);
              const apCoord = NODE_COORDS['ap'];
              const phoneCoord = NODE_COORDS['smartphone'];
              animatePacket(
                { id: 'p_ap_phone', fromX: apCoord.x, fromY: apCoord.y, toX: phoneCoord.x, toY: phoneCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'smartphone' },
                () => {
                  setNodeStates({
                    ...initialStates,
                    smartphone: 'success'
                  });
                  setCurrentStepText(`[Kết thúc] Truyền thành công! Các máy khác (PC B/C) hoàn toàn giữ im lặng, không nhận dữ liệu thừa.`);
                  onSimulationFinished();
                }
              );
            } else {
              setNodeStates({
                ...initialStates,
                [destNode]: 'success'
              });
              setCurrentStepText(`[Kết thúc] Máy nhận (${destNode.toUpperCase()}) nhận gói tin thành công (✓). Băng thông mạng được tối ưu tuyệt đối.`);
              onSimulationFinished();
            }
          }
        );
      }
    );
  };

  // 3. ROUTER SIMULATION
  const simulateRouter = (initialStates: any) => {
    // In router mode, the destination is typically the remote Server (8.8.8.8)
    const srcCoord = NODE_COORDS[sourceNode];
    const switchCoord = NODE_COORDS['hub_switch'];
    const routerCoord = NODE_COORDS['router'];
    const serverCoord = NODE_COORDS['server'];

    setCurrentStepText(`[Bước 1] ${sourceNode.toUpperCase()} nhận thấy IP đích (8.8.8.8) khác lớp mạng nội bộ, nên gửi gói tin tới Default Gateway (Router).`);
    animatePacket(
      { id: 'p1', fromX: srcCoord.x, fromY: srcCoord.y, toX: switchCoord.x, toY: switchCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'hub_switch' },
      () => {
        setNodeStates({
          ...initialStates,
          hub_switch: 'active',
          [sourceNode]: 'idle'
        });
        setCurrentStepText(`[Bước 2] Switch nội bộ chuyển tiếp dữ liệu tới cổng của Router.`);
        
        animatePacket(
          { id: 'p2', fromX: switchCoord.x, fromY: switchCoord.y, toX: routerCoord.x, toY: routerCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'router' },
          () => {
            setNodeStates({
              ...initialStates,
              router: 'active'
            });
            setCurrentStepText(`[Bước 3] Router đọc địa chỉ IP đích, tra cứu bảng định tuyến và định tuyến dữ liệu ra mạng Internet bên ngoài.`);

            animatePacket(
              { id: 'p3', fromX: routerCoord.x, fromY: routerCoord.y, toX: serverCoord.x, toY: serverCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'server' },
              () => {
                setNodeStates({
                  ...initialStates,
                  server: 'success'
                });
                setCurrentStepText(`[Bước 4] Máy chủ Web (8.8.8.8) nhận yêu cầu thành công, chuẩn bị gửi gói tin phản hồi (ACK) về cho máy khách.`);

                // Server sending ACK back
                setTimeout(() => {
                  setNodeStates({
                    ...initialStates,
                    server: 'active'
                  });
                  setCurrentStepText(`[Bước 5] Gói phản hồi (ACK) đi từ Máy chủ ngoài Internet quay trở lại Router.`);

                  animatePacket(
                    { id: 'p4', fromX: serverCoord.x, fromY: serverCoord.y, toX: routerCoord.x, toY: routerCoord.y, progress: 0, type: 'ack', status: 'moving', targetNodeId: 'router' },
                    () => {
                      setNodeStates({
                        ...initialStates,
                        router: 'active'
                      });
                      setCurrentStepText(`[Bước 6] Router chuyển tiếp gói phản hồi vào mạng LAN thông qua Switch.`);

                      animatePacket(
                        { id: 'p5', fromX: routerCoord.x, fromY: routerCoord.y, toX: switchCoord.x, toY: switchCoord.y, progress: 0, type: 'ack', status: 'moving', targetNodeId: 'hub_switch' },
                        () => {
                          setNodeStates({
                            ...initialStates,
                            hub_switch: 'active'
                          });
                          setCurrentStepText(`[Bước 7] Switch nội bộ gửi trả đúng gói phản hồi về cho máy yêu cầu ban đầu.`);

                          animatePacket(
                            { id: 'p6', fromX: switchCoord.x, fromY: switchCoord.y, toX: srcCoord.x, toY: srcCoord.y, progress: 0, type: 'ack', status: 'moving', targetNodeId: sourceNode },
                            () => {
                              setNodeStates({
                                ...initialStates,
                                [sourceNode]: 'success'
                              });
                              setCurrentStepText(`[Kết thúc] Chu trình hoàn tất! Máy khách ${sourceNode.toUpperCase()} nhận dữ liệu phản hồi thành công từ Internet.`);
                              onSimulationFinished();
                            }
                          );
                        }
                      );
                    }
                  );
                }, 1000);
              }
            );
          }
        );
      }
    );
  };

  // 4. ACCESS POINT SIMULATION
  const simulateAp = (initialStates: any) => {
    // This mode specifically highlights the Smartphone wireless connection
    const phoneCoord = NODE_COORDS['smartphone'];
    const apCoord = NODE_COORDS['ap'];
    const switchCoord = NODE_COORDS['hub_switch'];
    const destCoord = NODE_COORDS[destNode];

    if (sourceNode === 'smartphone') {
      // Phone sending data to wired node (like PC B)
      setCurrentStepText(`[Bước 1] Điện thoại di động phát sóng Wi-Fi truyền gói tin không dây tới Access Point.`);
      animatePacket(
        { id: 'p1', fromX: phoneCoord.x, fromY: phoneCoord.y, toX: apCoord.x, toY: apCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'ap' },
        () => {
          setNodeStates({
            ...initialStates,
            ap: 'active',
            smartphone: 'idle'
          });
          setCurrentStepText(`[Bước 2] Access Point chuyển đổi sóng không dây thành tín hiệu điện và truyền vào cáp mạng LAN tới Switch.`);

          animatePacket(
            { id: 'p2', fromX: apCoord.x, fromY: apCoord.y, toX: switchCoord.x, toY: switchCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'hub_switch' },
            () => {
              setNodeStates({
                ...initialStates,
                hub_switch: 'active'
              });
              setCurrentStepText(`[Bước 3] Switch chuyển tiếp gói tin tới đúng máy tính đích (${destNode.toUpperCase()}).`);

              animatePacket(
                { id: 'p3', fromX: switchCoord.x, fromY: switchCoord.y, toX: destCoord.x, toY: destCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: destNode },
                () => {
                  setNodeStates({
                    ...initialStates,
                    [destNode]: 'success'
                  });
                  setCurrentStepText(`[Kết thúc] Gói tin đi thành công từ thiết bị Không dây sang thiết bị Có dây!`);
                  onSimulationFinished();
                }
              );
            }
          );
        }
      );
    } else {
      // Wired PC (e.g. PC A) sending to Smartphone
      const srcCoord = NODE_COORDS[sourceNode];
      setCurrentStepText(`[Bước 1] Máy tính ${sourceNode.toUpperCase()} gửi gói tin có dây tới Switch.`);
      animatePacket(
        { id: 'p1', fromX: srcCoord.x, fromY: srcCoord.y, toX: switchCoord.x, toY: switchCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'hub_switch' },
        () => {
          setNodeStates({
            ...initialStates,
            hub_switch: 'active',
            [sourceNode]: 'idle'
          });
          setCurrentStepText(`[Bước 2] Switch nội bộ chuyển tiếp dữ liệu tới Access Point.`);

          animatePacket(
            { id: 'p2', fromX: switchCoord.x, fromY: switchCoord.y, toX: apCoord.x, toY: apCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'ap' },
            () => {
              setNodeStates({
                ...initialStates,
                ap: 'active'
              });
              setCurrentStepText(`[Bước 3] Access Point chuyển đổi tín hiệu mạng dây thành sóng vô tuyến Wi-Fi và truyền tới Điện thoại.`);

              animatePacket(
                { id: 'p3', fromX: apCoord.x, fromY: apCoord.y, toX: phoneCoord.x, toY: phoneCoord.y, progress: 0, type: 'data', status: 'moving', targetNodeId: 'smartphone' },
                () => {
                  setNodeStates({
                    ...initialStates,
                    smartphone: 'success'
                  });
                  setCurrentStepText(`[Kết thúc] Điện thoại nhận dữ liệu không dây thành công từ mạng LAN.`);
                  onSimulationFinished();
                }
              );
            }
          );
        }
      );
    }
  };

  // Generic helpers to handle packet animation along vectors
  const animatePacket = (packet: Packet, onComplete: () => void) => {
    setActivePackets([packet]);
    let progress = 0;
    const speedMultiplier = animationSpeed;

    const tick = () => {
      progress += 2.5 * speedMultiplier;
      if (progress >= 100) {
        setActivePackets([]);
        onComplete();
      } else {
        setActivePackets([{ ...packet, progress }]);
        animationFrameRef.current = requestAnimationFrame(tick);
      }
    };
    animationFrameRef.current = requestAnimationFrame(tick);
  };

  const animatePackets = (packets: Packet[], onComplete: () => void) => {
    setActivePackets(packets);
    let progress = 0;
    const speedMultiplier = animationSpeed;

    const tick = () => {
      progress += 2.5 * speedMultiplier;
      if (progress >= 100) {
        setActivePackets([]);
        onComplete();
      } else {
        setActivePackets(packets.map(p => ({ ...p, progress })));
        animationFrameRef.current = requestAnimationFrame(tick);
      }
    };
    animationFrameRef.current = requestAnimationFrame(tick);
  };

  // Compute absolute icon details for rendering inside SVG
  const getNodeColor = (nodeId: NodeId) => {
    if (nodeId === sourceNode) return 'text-blue-600 bg-blue-50 border-blue-500';
    if (nodeId === destNode) return 'text-emerald-600 bg-emerald-50 border-emerald-500';
    if (nodeId === 'smartphone' && !isApEnabled) return 'text-slate-300 bg-slate-100 border-slate-200';
    return 'text-slate-700 bg-white border-slate-300';
  };

  // Helper to draw clean SVG network lines
  const renderConnectionLine = (conn: typeof CONNECTIONS[0], index: number) => {
    const fromCoord = NODE_COORDS[conn.from];
    const toCoord = NODE_COORDS[conn.to];

    let isLinkActive = false;
    let isLinkWarning = false;

    // Determine line activity and styling during active animation
    activePackets.forEach(p => {
      if (
        (p.fromX === fromCoord.x && p.fromY === fromCoord.y && p.toX === toCoord.x && p.toY === toCoord.y) ||
        (p.fromX === toCoord.x && p.fromY === toCoord.y && p.toX === fromCoord.x && p.toY === fromCoord.y)
      ) {
        isLinkActive = true;
        if (p.type === 'broadcast-reject') {
          isLinkWarning = true;
        }
      }
    });

    const isFaded = !isApEnabled && (conn.from === 'smartphone' || conn.to === 'smartphone');

    let strokeColor = 'stroke-slate-300';
    let strokeWidth = '3';
    let dashArray = '';

    if (showConnections) {
      if (isLinkActive) {
        strokeColor = isLinkWarning ? 'stroke-amber-400' : 'stroke-indigo-500';
        strokeWidth = '4';
      } else if (isFaded) {
        strokeColor = 'stroke-slate-200';
        strokeWidth = '2';
      } else {
        strokeColor = 'stroke-slate-400';
      }
    } else {
      // Hidden connections -> very faint dashed lines
      strokeColor = 'stroke-slate-100';
      strokeWidth = '1.5';
      dashArray = '4,4';
    }

    return (
      <g key={index} id={`conn-${conn.from}-${conn.to}`}>
        <line
          x1={fromCoord.x}
          y1={fromCoord.y}
          x2={toCoord.x}
          y2={toCoord.y}
          className={`${strokeColor} transition-all duration-300`}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
        />
        {isLinkActive && (
          <line
            x1={fromCoord.x}
            y1={fromCoord.y}
            x2={toCoord.x}
            y2={toCoord.y}
            className={`stroke-white opacity-40 animate-pulse`}
            strokeWidth={parseFloat(strokeWidth) + 2}
            strokeDasharray="10, 10"
          />
        )}
      </g>
    );
  };

  return (
    <div className="flex flex-col gap-4 w-full" id="topology-wrapper">
      {/* Topology Title or Info Ribbon */}
      <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-md" id="topology-ribbon">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg shrink-0">
            <Zap className="w-5 h-5 text-amber-300 animate-bounce" />
          </div>
          <div>
            <h3 className="text-md font-bold text-indigo-100 flex items-center gap-2">
              Bảng điều khiển mô phỏng trực quan 2D
            </h3>
            <p className="text-xs text-indigo-300" id="topology-step-text">
              {currentStepText}
            </p>
          </div>
        </div>

        {/* Quick Node Indicator Legend */}
        <div className="flex items-center gap-4 text-xs font-medium border-t border-slate-800 md:border-t-0 pt-2.5 md:pt-0" id="topology-legend">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-blue-100 border border-blue-500 inline-block"></span>
            <span>Nguồn gửi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 border border-emerald-500 inline-block"></span>
            <span>Máy nhận đích</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div 
        className="relative bg-white border-2 border-slate-200 rounded-3xl overflow-hidden shadow-inner flex items-center justify-center p-2"
        id="topology-canvas-container"
        style={{ minHeight: '380px' }}
      >
        {/* Helper Selector Flags directly on nodes */}
        {isDirectSelecting && (
          <div className="absolute top-4 left-4 bg-amber-50 border border-amber-300 text-amber-950 font-bold text-sm px-4 py-2.5 rounded-xl shadow-md z-10 animate-pulse">
            👉 Click chọn máy trên sơ đồ làm: <strong className="text-amber-600 uppercase">{isDirectSelecting === 'source' ? 'Thiết bị gửi' : 'Thiết bị nhận'}</strong>
          </div>
        )}

        <svg 
          viewBox="0 0 840 480" 
          className="w-full h-auto select-none"
          id="network-svg"
        >
          {/* Background grid representation */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" rx="24" />

          {/* 1. Connections Behind Nodes */}
          {CONNECTIONS.map((conn, idx) => renderConnectionLine(conn, idx))}

          {/* Access Point Wireless Connection and Pulse Waves */}
          {isApEnabled ? (
            <g id="wireless-link-ap-smartphone">
              {/* Wireless connector wire */}
              <line
                x1={NODE_COORDS['ap'].x}
                y1={NODE_COORDS['ap'].y}
                x2={NODE_COORDS['smartphone'].x}
                y2={NODE_COORDS['smartphone'].y}
                className="stroke-amber-400 stroke-2"
                strokeDasharray="4,6"
              />
              {/* WiFi pulse wave animations */}
              {pulseWaves.map((wave, i) => {
                const cx = NODE_COORDS['ap'].x;
                const cy = NODE_COORDS['ap'].y;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={wave * 3}
                    className="fill-none stroke-amber-400/30 transition-opacity"
                    strokeWidth="1.5"
                    style={{
                      opacity: (50 - wave) / 50
                    }}
                  />
                );
              })}
            </g>
          ) : (
            <g id="wireless-link-ap-smartphone-disabled">
              <line
                x1={NODE_COORDS['ap'].x}
                y1={NODE_COORDS['ap'].y}
                x2={NODE_COORDS['smartphone'].x}
                y2={NODE_COORDS['smartphone'].y}
                className="stroke-slate-200 stroke-1.5"
                strokeDasharray="3,3"
              />
            </g>
          )}

          {/* 2. Render Packet Envelopes moving */}
          {activePackets.map((packet) => {
            // Linear interpolation of packet envelope coordinates
            const currentX = packet.fromX + ((packet.toX - packet.fromX) * packet.progress) / 100;
            const currentY = packet.fromY + ((packet.toY - packet.fromY) * packet.progress) / 100;

            const isReject = packet.type === 'broadcast-reject';
            const isAck = packet.type === 'ack';

            let pillBg = 'bg-indigo-600';
            if (isReject) pillBg = 'bg-amber-500';
            if (isAck) pillBg = 'bg-emerald-600';

            return (
              <g key={packet.id} className="pointer-events-none" id={`packet-${packet.id}`}>
                {/* Packet Halo Glow */}
                <circle
                  cx={currentX}
                  cy={currentY}
                  r="18"
                  className={`${isReject ? 'fill-amber-400/40' : 'fill-indigo-400/40'} animate-ping`}
                />
                
                {/* Packet Envelope Base */}
                <circle
                  cx={currentX}
                  cy={currentY}
                  r="14"
                  className={`${
                    isReject ? 'fill-amber-400 stroke-amber-600' : isAck ? 'fill-emerald-400 stroke-emerald-600' : 'fill-indigo-500 stroke-indigo-700'
                  } stroke-2`}
                />
                
                {/* Envelope Mail Icon inside */}
                <g transform={`translate(${currentX - 7}, ${currentY - 7})`}>
                  <path 
                    d="M1.5 2.5A1.5 1.5 0 0 0 0 4v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 14 10V4a1.5 1.5 0 0 0-1.5-1.5h-11zM1 4.36l6 3.16 6-3.16V10H1V4.36zm12-.73V4H1v-.37l6 3.16 6-3.16z" 
                    fill="#ffffff"
                  />
                </g>

                {/* Packet Description Floating Banner */}
                <foreignObject 
                  x={currentX - 60} 
                  y={currentY - 38} 
                  width="120" 
                  height="22"
                  className="overflow-visible"
                >
                  <div className={`flex items-center justify-center rounded-full text-[9px] font-bold text-white px-2 py-0.5 ${pillBg} shadow-sm text-center truncate`}>
                    {isAck ? 'Phản hồi ACK' : isReject ? 'Gói tin thừa' : 'Gói tin mạng'}
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* 3. Render Network Nodes (Devices) */}
          {INITIAL_NODES.map((node) => {
            const coord = NODE_COORDS[node.id];
            const state = nodeStates[node.id];
            const isSource = node.id === sourceNode;
            const isDest = node.id === destNode;
            const isAP = node.id === 'ap';
            const isSmartphone = node.id === 'smartphone';
            const isCentral = node.id === 'hub_switch';

            // Override some node characteristics based on mode
            let displayLabel = node.label;
            let displayType = node.type;

            if (isCentral) {
              displayLabel = activeMode === 'hub' ? 'Hub (Bộ tập trung)' : 'Switch (Chuyển mạch)';
              displayType = activeMode === 'hub' ? 'hub' : 'switch';
            }

            // Highlighting status colors
            let ringColor = 'stroke-slate-200';
            let pulseRing = false;

            if (isSource) {
              ringColor = 'stroke-blue-500';
              pulseRing = true;
            } else if (isDest) {
              ringColor = 'stroke-emerald-500';
              pulseRing = true;
            }

            if (state === 'active') {
              ringColor = 'stroke-indigo-500';
              pulseRing = true;
            } else if (state === 'success') {
              ringColor = 'stroke-emerald-500';
              pulseRing = true;
            } else if (state === 'failed') {
              ringColor = 'stroke-amber-400';
              pulseRing = false;
            }

            const isDimmed = isSmartphone && !isApEnabled;

            return (
              <g 
                key={node.id} 
                className={`cursor-pointer transition-all duration-300 ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                onMouseEnter={() => onHoverNode({ ...node, label: displayLabel, type: displayType })}
                onMouseLeave={() => onHoverNode(null)}
                onClick={() => handleNodeClick(node.id)}
                id={`node-${node.id}`}
              >
                {/* Animated Pulsing Ring behind active/selected nodes */}
                {pulseRing && (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r="34"
                    className={`${isSource ? 'fill-blue-500/10 stroke-blue-500/30' : 'fill-emerald-500/10 stroke-emerald-500/30'} stroke-[1.5] animate-ping`}
                  />
                )}

                {/* Base circle casing for Device Icon */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r="28"
                  className={`fill-white ${ringColor} transition-all duration-300 ${
                    isSource ? 'stroke-[3.5]' : isDest ? 'stroke-[3.5]' : 'stroke-2'
                  }`}
                  filter="drop-shadow(0px 2px 4px rgba(15, 23, 42, 0.08))"
                />

                {/* Device Icon Embedded */}
                <g transform={`translate(${coord.x - 14}, ${coord.y - 14})`}>
                  {displayType === 'pc' && (
                    <Laptop className={`w-7 h-7 ${isSource ? 'text-blue-600' : isDest ? 'text-emerald-600' : 'text-slate-700'}`} />
                  )}
                  {displayType === 'smartphone' && (
                    isApEnabled ? (
                      <Smartphone className={`w-7 h-7 ${isSource ? 'text-blue-600' : isDest ? 'text-emerald-600' : 'text-slate-700'}`} />
                    ) : (
                      <WifiOff className="w-7 h-7 text-slate-400" />
                    )
                  )}
                  {displayType === 'ap' && (
                    <Radio className={`w-7 h-7 ${isApEnabled ? 'text-purple-600 animate-pulse' : 'text-slate-400'}`} />
                  )}
                  {displayType === 'hub' && (
                    <Network className="w-7 h-7 text-amber-500" />
                  )}
                  {displayType === 'switch' && (
                    <Network className="w-7 h-7 text-indigo-600" />
                  )}
                  {displayType === 'router' && (
                    <Route className="w-7 h-7 text-rose-500" />
                  )}
                  {displayType === 'server' && (
                    <Server className={`w-7 h-7 ${isDest ? 'text-emerald-600' : 'text-slate-700'}`} />
                  )}
                </g>

                {/* Sender/Receiver badges pinned on top-right of node */}
                {isSource && (
                  <g transform={`translate(${coord.x + 12}, ${coord.y - 28})`}>
                    <circle r="10" className="fill-blue-600" />
                    <text textAnchor="middle" y="3" className="fill-white text-[9px] font-black">GỬI</text>
                  </g>
                )}
                {isDest && (
                  <g transform={`translate(${coord.x + 12}, ${coord.y - 28})`}>
                    <circle r="10" className="fill-emerald-600" />
                    <text textAnchor="middle" y="3" className="fill-white text-[9px] font-black">NHẬN</text>
                  </g>
                )}

                {/* Dynamic transmission statuses: (✓) Success or (✗) Rejected/Flooded */}
                {state === 'success' && (
                  <g transform={`translate(${coord.x - 22}, ${coord.y - 28})`}>
                    <circle r="10" className="fill-emerald-500" />
                    <text textAnchor="middle" y="4" className="fill-white text-[12px] font-bold">✓</text>
                  </g>
                )}
                {state === 'failed' && (
                  <g transform={`translate(${coord.x - 22}, ${coord.y - 28})`}>
                    <circle r="10" className="fill-rose-500" />
                    <text textAnchor="middle" y="4" className="fill-white text-[12px] font-bold">✗</text>
                  </g>
                )}

                {/* Node Metadata (Labels below node) */}
                <g transform={`translate(${coord.x}, ${coord.y + 44})`}>
                  {/* Primary Name */}
                  <text
                    textAnchor="middle"
                    className="font-bold text-xs fill-slate-800"
                    id={`label-${node.id}`}
                  >
                    {displayLabel}
                  </text>

                  {/* Subtext labels (IP / MAC) shown or hidden with toggle */}
                  {showLabels && (
                    <g transform="translate(0, 16)">
                      {/* IP address background pill */}
                      <rect
                        x="-55"
                        y="-10"
                        width="110"
                        height="14"
                        rx="4"
                        className="fill-slate-100"
                      />
                      <text
                        textAnchor="middle"
                        className="fill-slate-600 font-semibold text-[9px]"
                        id={`ip-${node.id}`}
                      >
                        {node.id === 'server' ? 'IP: 8.8.8.8' : 
                         node.id === 'hub_switch' ? (activeMode === 'switch' ? 'Lọc MAC Lớp 2' : 'Lớp 1 Vật lý') : 
                         `IP: ${node.ip}`}
                      </text>

                      {/* MAC Address info line */}
                      <text
                        textAnchor="middle"
                        y="15"
                        className="fill-slate-400 text-[8px] font-mono"
                        id={`mac-${node.id}`}
                      >
                        {node.id === 'hub_switch' ? '' : `MAC: ${node.mac}`}
                      </text>
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </svg>

        {/* If smartphone is disconnected */}
        {!isApEnabled && (
          <div className="absolute top-[80px] left-[350px] bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded flex items-center gap-1 shadow pointer-events-none" id="ap-disconnected-badge">
            <WifiOff className="w-3 h-3 text-red-400" /> Wi-Fi Tắt
          </div>
        )}
      </div>
    </div>
  );
}
