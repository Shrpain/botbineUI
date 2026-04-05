/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  History, 
  Play, 
  Square, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Activity, 
  AlertCircle,
  ChevronRight,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Terminal,
  Zap,
  Search,
  Filter,
  Download,
  Lock,
  Eye,
  EyeOff,
  Database,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// --- Mock Data ---
const PNL_DATA = [
  { time: '00:00', pnl: 0 },
  { time: '04:00', pnl: 120 },
  { time: '08:00', pnl: -50 },
  { time: '12:00', pnl: 280 },
  { time: '16:00', pnl: 450 },
  { time: '20:00', pnl: 390 },
  { time: '23:59', pnl: 620 },
];

const INITIAL_LOGS = [
  { id: 1, time: '13:10:05', type: 'info', message: 'Bot started successfully.' },
  { id: 2, time: '13:10:12', type: 'success', message: 'Connected to Binance API.' },
  { id: 3, time: '13:12:45', type: 'trade', message: 'Opened LONG BTCUSDT at 64,230.50' },
  { id: 4, time: '13:15:20', type: 'info', message: 'Monitoring market volatility...' },
];

const POSITIONS = [
  { symbol: 'BTCUSDT', side: 'LONG', size: '0.25', entry: '64,230.50', mark: '64,580.20', pnl: '+87.42', pnlPct: '+1.35%' },
  { symbol: 'ETHUSDT', side: 'SHORT', size: '2.50', entry: '3,450.10', mark: '3,420.45', pnl: '+74.12', pnlPct: '+0.86%' },
];

const TRADE_HISTORY = [
  { id: 'T1024', symbol: 'SOLUSDT', side: 'LONG', entry: '145.20', exit: '148.50', size: '50', pnl: '+165.00', date: '2024-04-04 10:20' },
  { id: 'T1023', symbol: 'BNBUSDT', side: 'SHORT', entry: '580.40', exit: '575.10', size: '10', pnl: '+53.00', date: '2024-04-04 08:15' },
  { id: 'T1022', symbol: 'BTCUSDT', side: 'LONG', entry: '66,100', exit: '65,800', size: '0.1', pnl: '-30.00', date: '2024-04-03 22:45' },
  { id: 'T1021', symbol: 'XRPUSDT', side: 'LONG', entry: '0.62', exit: '0.65', size: '1000', pnl: '+30.00', date: '2024-04-03 15:30' },
];

const ORDER_BOOK = {
  asks: [
    { price: '64,585.50', amount: '0.124', total: '0.124' },
    { price: '64,584.20', amount: '0.450', total: '0.574' },
    { price: '64,583.10', amount: '1.200', total: '1.774' },
    { price: '64,582.00', amount: '0.080', total: '1.854' },
  ],
  bids: [
    { price: '64,580.00', amount: '0.500', total: '0.500' },
    { price: '64,579.50', amount: '1.120', total: '1.620' },
    { price: '64,578.10', amount: '0.340', total: '1.960' },
    { price: '64,577.00', amount: '2.400', total: '4.360' },
  ]
};

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all duration-200 group",
      active ? "bg-yellow-400 text-black font-semibold" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
    )}
  >
    <Icon size={20} className={cn(active ? "text-black" : "text-zinc-500 group-hover:text-yellow-400")} />
    <span className="text-sm">{label}</span>
  </button>
);

const StatCard = ({ label, value, subValue, icon: Icon, trend }: { label: string, value: string, subValue?: string, icon: any, trend?: 'up' | 'down' }) => (
  <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex flex-col gap-2">
    <div className="flex justify-between items-start">
      <span className="text-zinc-500 text-xs font-medium uppercase tracking-wider">{label}</span>
      <div className="p-2 bg-zinc-800 rounded-lg text-zinc-400">
        <Icon size={18} />
      </div>
    </div>
    <div className="flex flex-col">
      <span className="text-2xl font-bold text-white font-mono">{value}</span>
      {subValue && (
        <div className={cn(
          "flex items-center gap-1 text-xs mt-1 font-medium",
          trend === 'up' ? "text-emerald-400" : trend === 'down' ? "text-rose-400" : "text-zinc-500"
        )}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : trend === 'down' ? <ArrowDownRight size={14} /> : null}
          {subValue}
        </div>
      )}
    </div>
  </div>
);

// --- Sub-Views ---

const DashboardView = ({ balance, logs }: { balance: number, logs: any[] }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard 
        label="Total Balance" 
        value={`$${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
        subValue="+2.4% from yesterday" 
        icon={Wallet} 
        trend="up" 
      />
      <StatCard 
        label="24h Realized PnL" 
        value="+$620.45" 
        subValue="12 winning trades" 
        icon={TrendingUp} 
        trend="up" 
      />
      <StatCard 
        label="Active Positions" 
        value="2" 
        subValue="Total Margin: $2,450" 
        icon={Activity} 
      />
      <StatCard 
        label="Win Rate" 
        value="68.4%" 
        subValue="-1.2% this week" 
        icon={Zap} 
        trend="down" 
      />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp size={20} className="text-yellow-400" />
              Equity Curve (24h)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PNL_DATA}>
                <defs>
                  <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#facc15" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#facc15" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="time" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="pnl" stroke="#facc15" strokeWidth={3} fillOpacity={1} fill="url(#colorPnl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
            <h3 className="text-lg font-bold">Active Positions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold bg-zinc-950/50">
                  <th className="px-6 py-4">Symbol</th>
                  <th className="px-6 py-4">Side</th>
                  <th className="px-6 py-4">Size</th>
                  <th className="px-6 py-4 text-right">PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {POSITIONS.map((pos, i) => (
                  <tr key={i} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-sm">{pos.symbol}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold", pos.side === 'LONG' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>
                        {pos.side}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-300 font-mono">{pos.size}</td>
                    <td className="px-6 py-4 text-right text-emerald-400 font-bold text-sm">{pos.pnl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col h-[600px]">
        <div className="p-6 border-b border-zinc-800">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Terminal size={20} className="text-zinc-400" />
            Bot Console
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] space-y-2">
          {logs.map((log) => (
            <div key={log.id} className="flex gap-3">
              <span className="text-zinc-600 shrink-0">[{log.time}]</span>
              <span className={cn("font-bold uppercase shrink-0", log.type === 'success' ? "text-emerald-500" : log.type === 'trade' ? "text-yellow-400" : "text-zinc-400")}>
                {log.type}:
              </span>
              <span className="text-zinc-300">{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const TradingView = () => (
  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
    <div className="lg:col-span-3 space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 h-[500px] flex flex-col items-center justify-center text-zinc-500">
        <Activity size={48} className="mb-4 opacity-20" />
        <p className="text-lg font-medium">Advanced Trading Chart</p>
        <p className="text-sm opacity-60">TradingView integration would render here.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4">Order Book</h3>
          <div className="space-y-1">
            {ORDER_BOOK.asks.map((ask, i) => (
              <div key={i} className="flex justify-between text-xs font-mono py-1 group relative">
                <div className="absolute inset-0 bg-rose-500/5 origin-right transition-transform" style={{ transform: `scaleX(${parseFloat(ask.amount) / 2})` }} />
                <span className="text-rose-400 relative z-10">{ask.price}</span>
                <span className="text-zinc-400 relative z-10">{ask.amount}</span>
                <span className="text-zinc-500 relative z-10">{ask.total}</span>
              </div>
            ))}
            <div className="py-3 text-center text-xl font-bold text-white border-y border-zinc-800 my-2">
              64,581.25
            </div>
            {ORDER_BOOK.bids.map((bid, i) => (
              <div key={i} className="flex justify-between text-xs font-mono py-1 group relative">
                <div className="absolute inset-0 bg-emerald-500/5 origin-left transition-transform" style={{ transform: `scaleX(${parseFloat(bid.amount) / 4})` }} />
                <span className="text-emerald-400 relative z-10">{bid.price}</span>
                <span className="text-zinc-400 relative z-10">{bid.amount}</span>
                <span className="text-zinc-500 relative z-10">{bid.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4">Manual Intervention</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors">BUY / LONG</button>
              <button className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition-colors">SELL / SHORT</button>
            </div>
            <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
              <div className="flex justify-between text-xs text-zinc-500 mb-2 font-bold uppercase tracking-widest">Quick Actions</div>
              <div className="grid grid-cols-2 gap-2">
                <button className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-xs font-bold border border-zinc-800">CLOSE ALL</button>
                <button className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-xs font-bold border border-zinc-800">CANCEL ORDERS</button>
                <button className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-xs font-bold border border-zinc-800">SET BREAK-EVEN</button>
                <button className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-xs font-bold border border-zinc-800">TRAIL STOP</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-4">Market Selection</h3>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 text-zinc-500" size={16} />
          <input type="text" placeholder="Search pairs..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-yellow-400" />
        </div>
        <div className="space-y-2">
          {['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'].map(pair => (
            <div key={pair} className="flex items-center justify-between p-3 hover:bg-zinc-800 rounded-xl cursor-pointer transition-colors group">
              <span className="text-sm font-bold">{pair}</span>
              <div className="flex flex-col items-end">
                <span className="text-xs font-mono text-zinc-300">64,581.2</span>
                <span className="text-[10px] text-emerald-400 font-bold">+1.24%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const HistoryView = () => (
  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
    <div className="p-6 border-b border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <h3 className="text-lg font-bold">Trade History</h3>
      <div className="flex gap-2">
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs font-bold transition-colors">
          <Filter size={14} /> Filter
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs font-bold transition-colors">
          <Download size={14} /> Export CSV
        </button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold bg-zinc-950/50">
            <th className="px-6 py-4">Trade ID</th>
            <th className="px-6 py-4">Symbol</th>
            <th className="px-6 py-4">Side</th>
            <th className="px-6 py-4">Entry</th>
            <th className="px-6 py-4">Exit</th>
            <th className="px-6 py-4">Size</th>
            <th className="px-6 py-4">PnL</th>
            <th className="px-6 py-4 text-right">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {TRADE_HISTORY.map((trade) => (
            <tr key={trade.id} className="hover:bg-zinc-800/30 transition-colors">
              <td className="px-6 py-4 text-xs font-mono text-zinc-500">{trade.id}</td>
              <td className="px-6 py-4 font-bold text-sm">{trade.symbol}</td>
              <td className="px-6 py-4">
                <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold", trade.side === 'LONG' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>
                  {trade.side}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-zinc-300 font-mono">{trade.entry}</td>
              <td className="px-6 py-4 text-sm text-zinc-300 font-mono">{trade.exit}</td>
              <td className="px-6 py-4 text-sm text-zinc-300 font-mono">{trade.size}</td>
              <td className={cn("px-6 py-4 text-sm font-bold", trade.pnl.startsWith('+') ? "text-emerald-400" : "text-rose-400")}>
                {trade.pnl}
              </td>
              <td className="px-6 py-4 text-right text-xs text-zinc-500">{trade.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SettingsView = () => {
  const [showKey, setShowKey] = useState(false);
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
            <Lock className="text-yellow-400" size={24} />
            API Configuration
          </h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Binance API Key</label>
              <div className="relative">
                <input 
                  type={showKey ? "text" : "password"} 
                  defaultValue="ak_829102938475f92a" 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-400 font-mono"
                />
                <button onClick={() => setShowKey(!showKey)} className="absolute right-4 top-3 text-zinc-500 hover:text-white">
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">API Secret</label>
              <input 
                type="password" 
                defaultValue="••••••••••••••••••••••••••••" 
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-400 font-mono"
              />
            </div>
            <div className="flex gap-4 pt-4">
              <button className="bg-yellow-400 text-black font-bold px-8 py-3 rounded-xl hover:bg-yellow-500 transition-colors">SAVE CHANGES</button>
              <button className="bg-zinc-800 text-white font-bold px-8 py-3 rounded-xl hover:bg-zinc-700 transition-colors">TEST CONNECTION</button>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
            <ShieldCheck className="text-emerald-400" size={24} />
            Risk Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Max Daily Loss</label>
                <div className="flex items-center gap-3">
                  <input type="text" defaultValue="500" className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono" />
                  <span className="text-zinc-500 font-bold">USD</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Max Open Positions</label>
                <input type="number" defaultValue="5" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono" />
              </div>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Default Stop Loss</label>
                <div className="flex items-center gap-3">
                  <input type="text" defaultValue="1.5" className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono" />
                  <span className="text-zinc-500 font-bold">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Default Take Profit</label>
                <div className="flex items-center gap-3">
                  <input type="text" defaultValue="3.0" className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono" />
                  <span className="text-zinc-500 font-bold">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Cpu size={20} className="text-zinc-400" />
            Engine Settings
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <span className="text-sm text-zinc-300">Telegram Notifications</span>
              <div className="w-10 h-5 bg-emerald-500 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <span className="text-sm text-zinc-300">Auto-Restart on Error</span>
              <div className="w-10 h-5 bg-zinc-800 rounded-full relative cursor-pointer">
                <div className="absolute left-1 top-1 w-3 h-3 bg-zinc-500 rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <span className="text-sm text-zinc-300">Debug Mode</span>
              <div className="w-10 h-5 bg-zinc-800 rounded-full relative cursor-pointer">
                <div className="absolute left-1 top-1 w-3 h-3 bg-zinc-500 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-rose-500 mb-2">Danger Zone</h3>
          <p className="text-xs text-rose-500/70 mb-4">Irreversible actions that affect your bot and funds.</p>
          <button className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-colors">RESET BOT DATA</button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [isBotRunning, setIsBotRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [balance, setBalance] = useState(12450.75);

  // Simulate real-time balance updates
  useEffect(() => {
    if (!isBotRunning) return;
    const interval = setInterval(() => {
      setBalance(prev => prev + (Math.random() - 0.45) * 2);
    }, 3000);
    return () => clearInterval(interval);
  }, [isBotRunning]);

  const toggleBot = () => {
    setIsBotRunning(!isBotRunning);
    const newLog = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      type: isBotRunning ? 'info' : 'success',
      message: isBotRunning ? 'Bot stopped by user.' : 'Bot started and scanning markets.'
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView balance={balance} logs={logs} />;
      case 'trading': return <TradingView />;
      case 'history': return <HistoryView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView balance={balance} logs={logs} />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return "Market Overview";
      case 'trading': return "Live Trading Terminal";
      case 'history': return "Trade Performance History";
      case 'settings': return "Bot Configuration";
      default: return "Dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans selection:bg-yellow-400 selection:text-black">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-zinc-800 bg-zinc-950/50 backdrop-blur-xl z-50 hidden md:flex flex-col p-4">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
            <Zap className="text-black fill-black" size={20} />
          </div>
          <h1 className="text-lg font-bold tracking-tight">QUANTUM<span className="text-yellow-400">BOT</span></h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={Activity} label="Live Trading" active={activeTab === 'trading'} onClick={() => setActiveTab('trading')} />
          <SidebarItem icon={History} label="Trade History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          <SidebarItem icon={Settings} label="Bot Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        <div className="mt-auto p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-400 font-medium">Binance API Connected</span>
          </div>
          <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1">API KEY</div>
          <div className="text-xs font-mono text-zinc-300 truncate">ak_829...f92a</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-6 min-h-screen pb-24 md:pb-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">{getPageTitle()}</h2>
            <p className="text-zinc-500 text-sm">Real-time monitoring of your automated trading strategies.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end mr-4">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">System Status</span>
              <span className={cn("text-sm font-semibold", isBotRunning ? "text-emerald-400" : "text-rose-400")}>
                {isBotRunning ? "ACTIVE & TRADING" : "IDLE / STOPPED"}
              </span>
            </div>
            <button 
              onClick={toggleBot}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition-all duration-300 shadow-lg",
                isBotRunning 
                  ? "bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white" 
                  : "bg-yellow-400 text-black hover:bg-yellow-500 shadow-yellow-400/20"
              )}
            >
              {isBotRunning ? <Square size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {isBotRunning ? "STOP BOT" : "START BOT"}
            </button>
          </div>
        </header>

        {/* View Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-zinc-950 border-t border-zinc-800 p-2 flex justify-around items-center z-50">
        <SidebarItem icon={LayoutDashboard} label="" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <SidebarItem icon={Activity} label="" active={activeTab === 'trading'} onClick={() => setActiveTab('trading')} />
        <SidebarItem icon={History} label="" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
        <SidebarItem icon={Settings} label="" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}
