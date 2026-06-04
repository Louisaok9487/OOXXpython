import { useEffect, useRef } from 'react';
import { Terminal, Code2, Cpu, Activity, Layout } from 'lucide-react';

const pythonCode = `
import streamlit as st
import numpy as np
import time

st.set_page_config(page_title="Neural OX Engine", layout="centered")

# Custom Sleek CSS
st.markdown("""
    <style>
    .main { background-color: transparent !important; }
    .stApp { background-color: transparent !important; }
    
    .stButton > button {
        height: 100px;
        font-size: 2.5rem !important;
        font-weight: 700;
        border-radius: 12px;
        background-color: #1E293B !important;
        border: 1px solid rgba(255,255,255,0.05);
        color: #F8FAFC;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .stButton > button:hover {
        border-color: #38BDF8 !important;
        transform: translateY(-2px);
    }
    .status-card {
        background: rgba(30, 41, 59, 0.5);
        border: 1px solid rgba(56, 189, 248, 0.2);
        padding: 1rem;
        border-radius: 12px;
        text-align: center;
        margin-bottom: 2rem;
        backdrop-filter: blur(8px);
    }
    .status-label {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        color: #64748B;
        margin-bottom: 0.5rem;
    }
    .status-value {
        font-size: 1.5rem;
        font-weight: 300;
        color: #F8FAFC;
    }
    </style>
""", unsafe_allow_html=True)

if 'board' not in st.session_state:
    st.session_state.board = np.full((3, 3), "")
    st.session_state.winner = None
    st.session_state.current_player = "X"
    st.session_state.game_mode = "v AI" # Default to AI mode

def check_winner(board):
    for i in range(3):
        if board[i, 0] == board[i, 1] == board[i, 2] != "": return board[i, 0]
        if board[0, i] == board[1, i] == board[2, i] != "": return board[0, i]
    if board[0, 0] == board[1, 1] == board[2, 2] != "": return board[0, 0]
    if board[0, 2] == board[1, 1] == board[2, 0] != "": return board[0, 2]
    if "" not in board: return "Draw"
    return None

def minimax(board, depth, is_maximizing):
    res = check_winner(board)
    if res == "O": return 10 - depth
    if res == "X": return depth - 10
    if res == "Draw": return 0

    if is_maximizing:
        best_score = -float('inf')
        for i in range(3):
            for j in range(3):
                if board[i, j] == "":
                    board[i, j] = "O"
                    score = minimax(board, depth + 1, False)
                    board[i, j] = ""
                    best_score = max(score, best_score)
        return best_score
    else:
        best_score = float('inf')
        for i in range(3):
            for j in range(3):
                if board[i, j] == "":
                    board[i, j] = "X"
                    score = minimax(board, depth + 1, True)
                    board[i, j] = ""
                    best_score = min(score, best_score)
        return best_score

def get_best_move(board):
    best_score = -float('inf')
    move = None
    for i in range(3):
        for j in range(3):
            if board[i, j] == "":
                board[i, j] = "O"
                score = minimax(board, 0, False)
                board[i, j] = ""
                if score > best_score:
                    best_score = score
                    move = (i, j)
    return move

# UI Header
mode = st.radio("Select Strategy Engine", ["v AI", "Local PvP"], horizontal=True, key="mode_select")
st.session_state.game_mode = mode

# Logic for AI Move
if st.session_state.game_mode == "v AI" and st.session_state.current_player == "O" and st.session_state.winner is None:
    with st.spinner("AI Thinking..."):
        time.sleep(0.5) # Simulate thinking time for UX
        move = get_best_move(st.session_state.board)
        if move:
            st.session_state.board[move[0], move[1]] = "O"
            st.session_state.current_player = "X"
            st.session_state.winner = check_winner(st.session_state.board)
            st.rerun()

# Status Display
status = "Your Turn (X)"
symbol_color = "#38BDF8"
if st.session_state.winner:
    if st.session_state.winner == "Draw":
        status = "Sequence Ended: Draw"
        symbol_color = "#94A3B8"
    else:
        status = f"System Victory: {st.session_state.winner}"
        symbol_color = "#38BDF8" if st.session_state.winner == "X" else "#F472B6"
elif st.session_state.current_player == "O":
    status = "AI Computing..." if st.session_state.game_mode == "v AI" else "Player O Turn"
    symbol_color = "#F472B6"

st.markdown(f"""
    <div class="status-card">
        <div class="status-label">Active Core Sequence</div>
        <div class="status-value" style="color: {symbol_color}">{status}</div>
    </div>
""", unsafe_allow_html=True)

# Grid Layout
for i in range(3):
    cols = st.columns(3)
    for j in range(3):
        val = st.session_state.board[i, j]
        label = val if val else " "
        if cols[j].button(label, key=f"cell-{i}-{j}", use_container_width=True):
            if st.session_state.board[i, j] == "" and st.session_state.winner is None:
                st.session_state.board[i, j] = st.session_state.current_player
                st.session_state.winner = check_winner(st.session_state.board)
                if not st.session_state.winner:
                    st.session_state.current_player = "O" if st.session_state.current_player == "X" else "X"
                st.rerun()

if st.button("Re-initialize Kernel Board", use_container_width=True):
    st.session_state.board = np.full((3, 3), "")
    st.session_state.winner = None
    st.session_state.current_player = "X"
    st.rerun()
`;

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (rootRef.current) {
      try {
        // Access stlite from global window object
        const stliteGlobal = (window as any).stlite;
        if (!stliteGlobal || typeof stliteGlobal.mount !== 'function') {
           console.error('stlite global or mount function is not available');
           return;
        }
        stliteGlobal.mount(
          {
            requirements: ['numpy'],
            entrypoint: 'app.py',
            files: {
              'app.py': pythonCode,
            },
            streamlitConfig: {
               'server.headless': true,
               'theme.primaryColor': '#38BDF8',
               'theme.backgroundColor': 'transparent',
               'theme.secondaryBackgroundColor': '#1E293B',
               'theme.textColor': '#F8FAFC',
            }
          },
          rootRef.current
        );
      } catch (err) {
        console.error('Failed to mount stlite:', err);
      }
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#0F172A] text-[#E2E8F0] font-sans overflow-hidden">
      {/* Top Bar */}
      <div className="h-12 bg-[#1E293B] border-b border-[#334155] flex items-center px-5 justify-between shrink-0">
        <div className="flex items-center gap-3 font-semibold text-[#38BDF8]">
          <Cpu className="w-5 h-5" />
          <span className="tracking-wider text-sm">PY-OX ENGINE v1.0</span>
        </div>
        
        <div className="flex bg-[#334155] h-full">
          <div className="px-6 flex items-center bg-[#0F172A] text-[#38BDF8] text-xs border-t-2 border-[#38BDF8] gap-2">
            <Layout className="w-4 h-4" />
            main.py
          </div>
          <div className="px-6 flex items-center text-[#94A3B8] text-xs gap-2 hover:bg-[#263244] cursor-pointer">
            <Code2 className="w-4 h-4" />
            engine.py
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse"></div>
          <span className="text-[11px] text-[#94A3B8]">WASM Kernel: Active</span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Mock Code Editor */}
        <div className="hidden lg:flex w-[40%] bg-[#0B1120] border-right border-[#334155] flex-col overflow-hidden">
          <div className="h-8 bg-[#1E293B] flex items-center px-4 text-[10px] text-[#64748B] uppercase tracking-widest font-medium">
            Source Code Reader
          </div>
          <div className="flex-1 p-6 font-mono text-sm overflow-auto text-[#94A3B8] leading-relaxed">
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">1</span>
              <div><span className="text-[#C678DD]">import</span> numpy <span className="text-[#C678DD]">as</span> np</div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">2</span>
              <div><span className="text-[#C678DD]">import</span> streamlit <span className="text-[#C678DD]">as</span> st</div>
            </div>
            <div className="flex gap-4"><span className="text-[#334155] text-right w-5 pt-0.5">3</span><div>&nbsp;</div></div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">4</span>
              <div><span className="text-[#C678DD]">class</span> <span className="text-[#61AFEF]">TicTacToeEngine</span>:</div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">5</span>
              <div className="pl-6"><span className="text-[#C678DD]">def</span> <span className="text-[#61AFEF]">__init__</span>(self):</div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">6</span>
              <div className="pl-12">self.board = np.zeros((<span className="text-[#D19A66]">3</span>, <span className="text-[#D19A66]">3</span>))</div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">7</span>
              <div className="pl-12">self.current = <span className="text-[#98C379]">"X"</span></div>
            </div>
            <div className="flex gap-4"><span className="text-[#334155] text-right w-5 pt-0.5">8</span><div>&nbsp;</div></div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">9</span>
              <div className="pl-6"><span className="text-[#C678DD]">def</span> <span className="text-[#61AFEF]">compute_logic</span>(self):</div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">10</span>
              <div className="pl-12"><span className="text-[#5C6370]"># Analyzing multi-branching board states</span></div>
            </div>
            <div className="flex gap-4">
              <span className="text-[#334155] text-right w-5 pt-0.5">11</span>
              <div className="pl-12"><span className="text-[#C678DD]">pass</span></div>
            </div>
            <div className="mt-8 text-[#5C6370] italic"># End of sequence logic buffer</div>
          </div>
        </div>

        {/* Game Area */}
        <div className="flex-1 bg-[radial-gradient(circle_at_center,_#1E293B_0%,_#0F172A_100%)] flex flex-col items-center justify-center relative">
          <div className="absolute top-8 text-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#64748B] mb-2 font-bold">Neural Session Active</div>
            <div className="text-xl font-light text-[#F8FAFC]">Match ID: OX-99021</div>
          </div>
          
          <div className="w-full max-w-xl h-full flex flex-col">
            <div id="stlite-root" ref={rootRef} className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* Footer Console */}
      <div className="h-32 bg-[#020617] border-t border-[#334155] p-5 font-mono text-[11px] text-[#10B981] overflow-hidden">
        <div className="flex gap-4 mb-1">
          <span className="text-[#64748B]">{new Date().toLocaleTimeString()}</span>
          <span>[SYSTEM] Python Streamlit WASM context initialized... <span className="text-[#38BDF8]">OK</span></span>
        </div>
        <div className="flex gap-4 mb-1">
          <span className="text-[#64748B]">{new Date().toLocaleTimeString()}</span>
          <span>[IO] Connecting to local stlite proxy... <span className="text-[#38BDF8]">ESTABLISHED</span></span>
        </div>
        <div className="flex gap-4 mb-1">
          <span className="text-[#64748B]">{new Date().toLocaleTimeString()}</span>
          <span className="text-[#38BDF8]">[KERNEL] Rendering game interface boards at viewport 0x0...</span>
        </div>
        <div className="flex gap-4 mb-1">
          <span className="text-[#64748B]">{new Date().toLocaleTimeString()}</span>
          <span className="text-[#F472B6] animate-pulse">Waiting for user input sequence...</span>
        </div>
      </div>
    </div>
  );
}


