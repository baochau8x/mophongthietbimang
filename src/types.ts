export type DeviceType = 'hub' | 'switch' | 'router' | 'ap' | 'pc' | 'smartphone' | 'server';

export type ActiveMode = 'hub' | 'switch' | 'router' | 'ap';

export type NodeId = 'pcA' | 'pcB' | 'pcC' | 'smartphone' | 'hub_switch' | 'router' | 'server' | 'ap';

export interface NetworkNode {
  id: NodeId;
  label: string;
  type: DeviceType;
  ip: string;
  mac: string;
  x: number; // SVG X coordinate
  y: number; // SVG Y coordinate
  info: string;
  description: string;
}

export interface Connection {
  from: NodeId;
  to: NodeId;
  type: 'wired' | 'wireless';
}

export interface AnimationStep {
  id: number;
  description: string;
  activePackets: Array<{
    id: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    progress: number; // 0 to 1
    type: 'success' | 'broadcast-reject' | 'normal';
    status: 'moving' | 'accepted' | 'rejected' | 'pending';
    targetNodeId: NodeId;
  }>;
  nodeStatuses: Record<NodeId, 'idle' | 'active' | 'success' | 'failed'>;
}

export interface DeviceInfo {
  name: string;
  vietnameseName: string;
  role: string;
  analogy: string; // Everyday life analogy (e.g. Mailman vs Megaphone)
  howItWorks: string;
  prosCons: string;
}
