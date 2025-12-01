import React, {useState, useEffect} from 'react';
import { ethers } from 'ethers';
import config from './config';
import factoryAbi from './abi_factory.json';
import poolAbi from './abi_pool.json';
import nftAbi from './abi_nft.json';

function ConnectButton({account, onConnect}) {
  return account ? (
    <div className="flex items-center space-x-3">
      <div className="px-3 py-1 bg-green-100 text-green-800 rounded">{account.slice(0,6)}...{account.slice(-4)}</div>
    </div>
  ) : (
    <button onClick={onConnect} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Connect Wallet</button>
  );
}

function PoolCard({poolAddr, onSelect}) {
  return (
    <div className="bg-white shadow p-4 rounded">
      <div className="text-sm text-gray-500">Pool</div>
      <div className="text-sm font-mono text-indigo-700 break-all">{poolAddr}</div>
      <button onClick={()=>onSelect(poolAddr)} className="mt-3 px-3 py-1 bg-indigo-50 text-indigo-700 rounded">Select</button>
    </div>
  );
}

export default function App(){
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [factoryAddr, setFactoryAddr] = useState(config.factory || '');
  const [tokenA, setTokenA] = useState(config.tokenA || '');
  const [tokenB, setTokenB] = useState(config.tokenB || '');
  const [poolAddr, setPoolAddr] = useState('');
  const [status, setStatus] = useState('');
  const [reserves, setReserves] = useState({r0:'0', r1:'0'});

  useEffect(()=> {
    if (window.ethereum) {
      const prov = new ethers.providers.Web3Provider(window.ethereum);
      setProvider(prov);
    }
  }, []);

  async function connectWallet(){
    if (!window.ethereum) { alert('Install MetaMask'); return; }
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    const prov = new ethers.providers.Web3Provider(window.ethereum);
    const s = prov.getSigner();
    const acc = await s.getAddress();
    setProvider(prov);
    setSigner(s);
    setAccount(acc);
    setStatus('Wallet connected');
  }

  async function createPool(){
    try{
      if (!factoryAddr) { alert('Set factory address'); return; }
      const factory = new ethers.Contract(factoryAddr, factoryAbi, signer);
      setStatus('Creating pool...');
      const tx = await factory.createPool(tokenA, tokenB);
      await tx.wait();
      const pool = await factory.getPool(tokenA, tokenB);
      setPoolAddr(pool);
      setStatus('Pool created');
    }catch(e){ console.error(e); setStatus('Error: '+ (e.message || e)); }
  }

  async function fetchReserves(){
    try{
      if (!poolAddr) { alert('Set pool address'); return; }
      const pool = new ethers.Contract(poolAddr, poolAbi, provider);
      const r0 = await pool.reserve0();
      const r1 = await pool.reserve1();
      setReserves({r0:ethers.utils.formatEther(r0), r1:ethers.utils.formatEther(r1)});
      setStatus('Reserves fetched');
    }catch(e){ console.error(e); setStatus('Error: '+ (e.message || e)); }
  }

  async function addLiquidity(){
    try{
      if (!poolAddr) { alert('Set pool address'); return; }
      const pool = new ethers.Contract(poolAddr, poolAbi, signer);
      const a0 = prompt('Amount token A (decimal):', '1');
      const a1 = prompt('Amount token B (decimal):', '1');
      const amount0 = ethers.utils.parseEther(a0);
      const amount1 = ethers.utils.parseEther(a1);
      const ercAbi = ["function approve(address spender, uint256 amount) external returns (bool)"];
      const token0 = new ethers.Contract(tokenA, ercAbi, signer);
      const token1 = new ethers.Contract(tokenB, ercAbi, signer);
      setStatus('Approving tokens...');
      await token0.approve(poolAddr, amount0);
      await token1.approve(poolAddr, amount1);
      setStatus('Adding liquidity...');
      const tx = await pool.addLiquidity(amount0, amount1, account, 'frontend-ui');
      await tx.wait();
      setStatus('Liquidity added');
      await fetchReserves();
    }catch(e){ console.error(e); setStatus('Error: '+ (e.message || e)); }
  }

  async function swap(){
    try{
      if (!poolAddr) { alert('Set pool address'); return; }
      const input = prompt('Input token address (tokenA or tokenB):', tokenA);
      const amt = prompt('Amount decimal to swap:', '0.1');
      const amount = ethers.utils.parseEther(amt);
      const pool = new ethers.Contract(poolAddr, poolAbi, signer);
      const minOut = 0;
      const deadline = Math.floor(Date.now()/1000) + 60;
      setStatus('Swapping...');
      const tx = await pool.swap(input, amount, minOut, deadline);
      await tx.wait();
      setStatus('Swap executed');
      await fetchReserves();
    }catch(e){ console.error(e); setStatus('Error: '+ (e.message || e)); }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-indigo-700">AMM + LP NFT — Demo</h1>
            <p className="text-sm text-gray-500">Designed frontend — connect, create pools, add liquidity, swap</p>
          </div>
          <div className="flex items-center space-x-4">
            <ConnectButton account={account} onConnect={connectWallet} />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-3 gap-6">
          <aside className="col-span-1">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-2">Config</h3>
              <label className="text-sm text-gray-600">Factory</label>
              <input className="w-full mt-1 p-2 border rounded" value={factoryAddr} onChange={e=>setFactoryAddr(e.target.value)} placeholder="Factory address"/>
              <label className="text-sm text-gray-600 mt-2 block">Token A</label>
              <input className="w-full mt-1 p-2 border rounded" value={tokenA} onChange={e=>setTokenA(e.target.value)} placeholder="Token A address"/>
              <label className="text-sm text-gray-600 mt-2 block">Token B</label>
              <input className="w-full mt-1 p-2 border rounded" value={tokenB} onChange={e=>setTokenB(e.target.value)} placeholder="Token B address"/>
              <div className="mt-3 flex space-x-2">
                <button onClick={createPool} className="px-3 py-2 bg-indigo-600 text-white rounded">Create Pool</button>
                <button onClick={()=>{setPoolAddr(prompt('Enter pool address'))}} className="px-3 py-2 bg-gray-100 rounded">Set Pool</button>
              </div>
              <div className="mt-3 text-sm text-gray-500">Status: {status}</div>
            </div>
          </aside>

          <section className="col-span-2 space-y-6">
            <div className="bg-white p-4 rounded shadow">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">Pool Actions</h3>
                <div className="text-sm text-gray-500">Selected pool: <span className="font-mono">{poolAddr || '—'}</span></div>
              </div>
              <div className="mt-4 flex space-x-3">
                <button onClick={fetchReserves} className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded">Fetch Reserves</button>
                <button onClick={addLiquidity} className="px-3 py-2 bg-green-600 text-white rounded">Add Liquidity</button>
                <button onClick={swap} className="px-3 py-2 bg-yellow-500 text-white rounded">Swap</button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded">
                  <div className="text-sm text-gray-500">Reserve Token A</div>
                  <div className="text-2xl font-semibold text-indigo-700">{reserves.r0}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <div className="text-sm text-gray-500">Reserve Token B</div>
                  <div className="text-2xl font-semibold text-indigo-700">{reserves.r1}</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-3">Pools</h3>
              <div className="grid grid-cols-2 gap-4">
                {poolAddr ? <PoolCard poolAddr={poolAddr} onSelect={(p)=>setPoolAddr(p)} /> : <div className="text-sm text-gray-500">No pool selected</div>}
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold mb-2">LP NFT Viewer</h3>
              <p className="text-sm text-gray-500">View LP NFT metadata via contract calls (not fully implemented). Use tokenId and call NFT contract.</p>
            </div>
          </section>
        </div>
      </main>

      <footer className="text-center py-6 text-sm text-gray-500">
        Built with ❤️ — Demo UI. Paste contract addresses into Config or use UI to set them.
      </footer>
    </div>
  );
}
