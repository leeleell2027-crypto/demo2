"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Upload, Trash2, ArrowLeft, RefreshCw, Table, BarChart2, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Layers } from 'lucide-react';
import Link from 'next/link';
import Pagination from '@/components/Pagination';

interface TradeHistory {
    id: number;
    executedAt: string;
    coin: string;
    market: string;
    side: string;
    quantity: string;
    price: string;
    totalAmount: string;
    fee: string;
    settlementAmount: string;
    orderedAt: string;
}

export default function TradeHistoryPage() {
    const [tradeHistories, setTradeHistories] = useState<TradeHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const [page, setPage] = useState(1);
    const [size, setSize] = useState(20);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [coin, setCoin] = useState('');
    const [side, setSide] = useState('전체');
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);

    const [availableCoins, setAvailableCoins] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<'table' | 'chart' | 'btc'>('table');
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [chartDate, setChartDate] = useState(new Date().toISOString().split('T')[0]);
    const [chartMetric, setChartMetric] = useState<'amount' | 'quantity'>('amount');

    const fetchHistories = async (currentPage = page) => {
        setLoading(true);
        try {
            const query = new URLSearchParams({
                page: currentPage.toString(),
                size: size.toString(),
            });
            if (startDate) query.append('startDate', startDate);
            if (endDate) query.append('endDate', endDate);
            if (coin) query.append('coin', coin);
            if (side !== '전체') query.append('side', side);

            const res = await fetch(`/api/trade-history?${query.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setTradeHistories(data.content || []);
                setTotalPages(data.totalPages || 1);
                setTotalElements(data.totalElements || 0);
            }
        } catch (error) {
            console.error('Error fetching trade histories:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const view = params.get('view');
            if (view === 'btc' || view === 'chart' || view === 'table') {
                setViewMode(view);
            }
        }
    }, []);

    useEffect(() => {
        fetchHistories(page);
    }, [page, size]);

    useEffect(() => {
        const fetchCoins = async () => {
            try {
                const res = await fetch('/api/trade-history/coins');
                if (res.ok) {
                    const data = await res.json();
                    setAvailableCoins(data || []);
                }
            } catch (error) {
                console.error('Error fetching coins:', error);
            }
        };
        fetchCoins();
    }, []);

    // Fetch stats data directly from the backend API when in chart mode
    const [chartData, setChartData] = useState<{ name: string, value: number, color: string }[]>([]);
    const [selectedBtcCoin, setSelectedBtcCoin] = useState('BTC');
    const [btcHistories, setBtcHistories] = useState<{ id: number, coin?: string, date: string, price: string }[]>([]);

    const fetchStats = async () => {
        if (viewMode !== 'chart') return;
        try {
            const query = new URLSearchParams();
            if (chartDate) query.append('endDate', chartDate);
            if (coin) query.append('coin', coin);
            if (side !== '전체') query.append('side', side);
            query.append('includeBtc', (chartMetric === 'quantity').toString());

            const res = await fetch(`/api/trade-history/stats?${query.toString()}`);
            if (res.ok) {
                const data: { coinName: string, totalValue: number, totalQuantity: number, currentPrice: number, currentValue: number }[] = await res.json();

                const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#f43f5e'];
                let colorIndex = 0;

                const formattedData = data.map((item) => ({
                    name: item.coinName,
                    value: chartMetric === 'amount' ? item.totalValue : item.totalQuantity,
                    currentPrice: item.currentPrice,
                    currentValue: item.currentValue,
                    costBasis: item.totalValue,
                    heldQuantity: item.totalQuantity,
                    color: colors[colorIndex++ % colors.length]
                }));
                setChartData(formattedData);
            }
        } catch (error) {
            console.error('Error fetching stats for chart:', error);
        }
    };

    const fetchBtcHistories = async () => {
        try {
            const res = await fetch(`/api/trade-history/btc-market?coin=ALL`);
            if (res.ok) {
                const data = await res.json();
                setBtcHistories(data || []);
            }
        } catch (error) {
            console.error('Error fetching coin market history:', error);
        }
    };

    useEffect(() => {
        if (viewMode === 'chart') {
            fetchStats();
        } else if (viewMode === 'btc') {
            fetchBtcHistories();
        }
    }, [viewMode, chartDate, chartMetric]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('ko-KR', { style: 'decimal' }).format(Math.floor(value));
    };

    const formatNumericString = (val: string | undefined | number) => {
        if (val === undefined || val === null || val === '') return '0';
        if (typeof val === 'number') return formatCurrency(val);
        const num = parseFloat(String(val).replace(/,/g, ''));
        if (isNaN(num)) return val;
        return formatCurrency(num);
    };

    const formatQuantity = (val: string | undefined | number) => {
        if (val === undefined || val === null || val === '') return '0';
        const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''));
        if (isNaN(num)) return val;
        return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 8 }).format(num);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/trade-history/upload', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert(data.message || '업로드 성공');
                setFile(null);
                setPage(1);
                fetchHistories(1);

                // Refresh coins after upload
                const coinsRes = await fetch('/api/trade-history/coins');
                if (coinsRes.ok) {
                    const coinsData = await coinsRes.json();
                    setAvailableCoins(coinsData || []);
                }
            } else {
                alert(data.message || '업로드 실패');
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('업로드 중 오류가 발생했습니다.');
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteAll = async () => {
        if (!confirm('정말로 모든 거래 내역을 삭제하시겠습니까?')) return;

        try {
            const res = await fetch('/api/trade-history/all', {
                method: 'DELETE',
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert('삭제되었습니다.');
                setPage(1);
                fetchHistories(1);
            } else {
                alert('삭제 실패');
            }
        } catch (error) {
            console.error('Error deleting histories:', error);
        }
    };

    return (
        <div className="page-container-full">
            {/* Uploading Overlay */}
            {uploading && (
                <div className="loading-overlay" style={{ animation: 'backdrop-fade 0.3s ease' }}>
                    <div className="loading-spinner"></div>
                    <div style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontWeight: 600 }}>파일 업로드 중...</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>데이터가 많을 경우 시간이 소요될 수 있습니다.</div>
                </div>
            )}

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* Header Section */}
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', marginBottom: '4px' }}>
                                    <Table size={20} />
                                    <span style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Financial</span>
                                </div>
                                <h1 className="header-title" style={{ fontSize: '2.5rem', margin: 0 }}>Trade History</h1>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div className="glass-panel" style={{ display: 'flex', padding: '4px', borderRadius: '12px' }}>
                                <button
                                    onClick={() => {
                                        setViewMode('table');
                                        if (typeof window !== 'undefined') window.history.replaceState(null, '', '/trade-history');
                                    }}
                                    className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
                                >
                                    <Table size={16} /> Table
                                </button>
                                <button
                                    onClick={() => {
                                        setViewMode('chart');
                                        if (typeof window !== 'undefined') window.history.replaceState(null, '', '/trade-history?view=chart');
                                    }}
                                    className={`tab-btn ${viewMode === 'chart' ? 'active' : ''}`}
                                >
                                    <BarChart2 size={16} /> Stats
                                </button>
                                <button
                                    onClick={() => {
                                        setViewMode('btc');
                                        if (typeof window !== 'undefined') window.history.replaceState(null, '', '/trade-history?view=btc');
                                    }}
                                    className={`tab-btn ${viewMode === 'btc' ? 'active' : ''}`}
                                >
                                    <RefreshCw size={16} /> BTC
                                </button>
                                <Link
                                    href="/trade-summary"
                                    className="tab-btn"
                                    style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                                    title="분할 체결 블록을 동일 주문 및 시간대별로 합산하여 확인합니다."
                                >
                                    <Layers size={16} /> 주문/시간별 합산
                                </Link>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                    id="file-upload"
                                />
                                <label
                                    htmlFor="file-upload"
                                    className="btn btn-secondary"
                                    style={{ cursor: 'pointer', fontSize: '0.85rem' }}
                                >
                                    {file ? file.name : 'Select File'}
                                </label>
                                <button
                                    onClick={handleUpload}
                                    disabled={!file || uploading}
                                    className="btn btn-primary"
                                    style={{ color: '#ffffff' }}
                                >
                                    <Upload size={18} />
                                </button>
                                <button
                                    onClick={handleDeleteAll}
                                    className="sidebar-logout-btn"
                                    style={{ padding: '8px 12px', width: 'auto' }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Banner to Aggregated Summary Page */}
                    {viewMode === 'table' && (
                        <div style={{
                            padding: '12px 18px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            border: '1px solid rgba(99, 102, 241, 0.25)',
                            borderRadius: '12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '16px',
                            flexWrap: 'wrap',
                            gap: '12px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                                <span style={{ fontSize: '1.2rem' }}>💡</span>
                                <div>
                                    <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>분할 체결(블록구매) 내역을 합쳐서 보고 싶으신가요?</span>
                                    <span style={{ color: 'var(--text-muted)', marginLeft: '8px' }}>동일 주문 및 특정 시간 범위별로 묶어 실제 총 매수 금액과 수량을 확인하세요.</span>
                                </div>
                            </div>
                            <Link
                                href="/trade-summary"
                                className="btn btn-primary"
                                style={{ color: '#fff', fontSize: '0.82rem', padding: '6px 14px', textDecoration: 'none', whiteSpace: 'nowrap' }}
                            >
                                주문/시간별 합산 페이지 이동 →
                            </Link>
                        </div>
                    )}

                    {/* Filter Section (Row 2) */}
                    {viewMode !== 'btc' && (
                        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-end' }}>
                            <div style={{ flex: '1', minWidth: '300px', display: 'flex', gap: '16px' }}>
                                {viewMode === 'table' ? (
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Period</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="input-control"
                                            />
                                            <span style={{ color: 'var(--text-muted)' }}>~</span>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="input-control"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Base Date</label>
                                        <input
                                            type="date"
                                            value={chartDate}
                                            onChange={(e) => setChartDate(e.target.value)}
                                            className="input-control"
                                        />
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Coin</label>
                                    <select
                                        value={coin}
                                        onChange={(e) => { setCoin(e.target.value); setPage(1); }}
                                        className="input-control"
                                    >
                                        <option value="" style={{ color: 'black' }}>All Coins</option>
                                        {availableCoins.map((c) => (
                                            <option key={c} value={c} style={{ color: 'black' }}>{c}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Side</label>
                                    <select
                                        value={side}
                                        onChange={(e) => setSide(e.target.value)}
                                        className="input-control"
                                    >
                                        <option value="전체" style={{ color: 'black' }}>All (전체)</option>
                                        <option value="매수" style={{ color: 'black' }}>매수 (Buy)</option>
                                        <option value="매도" style={{ color: 'black' }}>매도 (Sell)</option>
                                        <option value="입금" style={{ color: 'black' }}>입금 (Deposit)</option>
                                        <option value="출금" style={{ color: 'black' }}>출금 (Withdraw)</option>
                                    </select>
                                </div>

                                {viewMode === 'table' && (
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Rows</label>
                                        <select
                                            value={size}
                                            onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}
                                            className="input-control"
                                        >
                                            <option value={20} style={{ color: 'black' }}>20 rows</option>
                                            <option value={50} style={{ color: 'black' }}>50 rows</option>
                                            <option value={100} style={{ color: 'black' }}>100 rows</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    if (viewMode === 'table') {
                                        setPage(1);
                                        fetchHistories(1);
                                    } else {
                                        fetchStats();
                                    }
                                }}
                                className="btn btn-primary"
                                style={{ color: '#ffffff', padding: '10px 32px', fontWeight: 'bold' }}
                            >
                                Search
                            </button>
                        </div>
                    )}
                </div>

                {/* Content Section */}
                {viewMode === 'table' ? (
                    <div className="data-table-container">
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>체결시간</th>
                                        <th>마켓/코인</th>
                                        <th>종류</th>
                                        <th style={{ textAlign: 'right' }}>수량/단가</th>
                                        <th style={{ textAlign: 'right' }}>정산금액/수수료</th>
                                        <th style={{ textAlign: 'right' }}>거래금액</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                                로딩 중...
                                            </td>
                                        </tr>
                                    ) : tradeHistories.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                                등록된 거래 내역이 없습니다. CSV 또는 Excel 파일을 업로드해주세요.
                                            </td>
                                        </tr>
                                    ) : (
                                        tradeHistories.map((t, i) => (
                                            <motion.tr
                                                key={t.id || i}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.01 }}
                                                style={{ borderBottom: '1px solid var(--glass-border)' }}
                                                whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                                            >
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ fontWeight: '500' }}>{t.executedAt}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>주문: {t.orderedAt}</div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{t.coin}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)', opacity: 0.8 }}>{t.market}</div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    {(() => {
                                                        const s = (t.side || '').trim();
                                                        const isBuy = s === '매수' || s.toLowerCase().includes('buy');
                                                        const isSell = s === '매도' || s.toLowerCase().includes('sell');
                                                        const isDeposit = s === '입금' || s.toLowerCase().includes('deposit');
                                                        const isWithdraw = s === '출금' || s.toLowerCase().includes('withdraw');
                                                        const bg = isBuy ? 'rgba(239, 68, 68, 0.15)' : isSell ? 'rgba(59, 130, 246, 0.15)' : isDeposit ? 'rgba(16, 185, 129, 0.15)' : isWithdraw ? 'rgba(245, 158, 11, 0.15)' : 'rgba(148, 163, 184, 0.15)';
                                                        const color = isBuy ? '#ef4444' : isSell ? '#3b82f6' : isDeposit ? '#10b981' : isWithdraw ? '#f59e0b' : '#64748b';
                                                        return (
                                                            <span style={{
                                                                padding: '4px 8px',
                                                                borderRadius: '6px',
                                                                fontSize: '0.8rem',
                                                                fontWeight: 'bold',
                                                                backgroundColor: bg,
                                                                color: color
                                                            }}>
                                                                {t.side}
                                                            </span>
                                                        );
                                                    })()}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <div style={{ fontWeight: '500' }}>{formatQuantity(t.quantity)}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>@ {formatNumericString(t.price)}</div>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <div style={{ fontWeight: '500' }}>{formatNumericString(t.settlementAmount)}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#f59e0b' }}>수수료: {formatNumericString(t.fee)}</div>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontWeight: 'bold', color: 'var(--text-muted)', fontSize: '1.0rem', opacity: 0.5 }}>
                                                    {formatNumericString(t.totalAmount)}
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                                {!loading && tradeHistories.length > 0 && (
                                    <tfoot style={{ background: 'var(--table-footer-bg)', borderTop: '2px solid var(--glass-border)' }}>
                                        <tr style={{ borderBottom: 'none' }}>
                                            <td colSpan={4} style={{ padding: '20px 16px', fontWeight: 'bold', textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.9rem' }}>페이지 합계 (Page Totals)</td>
                                            <td style={{ padding: '20px 16px', textAlign: 'right' }}>
                                                <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.2rem' }}>{formatNumericString(tradeHistories.reduce((sum, t) => sum + (parseFloat(String(t.settlementAmount).replace(/,/g, '')) || 0), 0))}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#f59e0b', marginTop: '4px' }}>수수료: {formatNumericString(tradeHistories.reduce((sum, t) => sum + (parseFloat(String(t.fee).replace(/,/g, '')) || 0), 0))}</div>
                                            </td>
                                            <td style={{ padding: '20px 16px', textAlign: 'right', fontWeight: 'bold', color: 'var(--text-muted)', fontSize: '0.9rem', opacity: 0.5 }}>
                                                {formatNumericString(tradeHistories.reduce((sum, t) => sum + (parseFloat(String(t.totalAmount).replace(/,/g, '')) || 0), 0))}
                                            </td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            totalCount={totalElements}
                            onPageChange={setPage}
                            style={{ borderTop: '1px solid var(--glass-border)', background: '#ffffff', padding: '24px 0 24px' }}
                        />
                    </div>
                ) : viewMode === 'chart' ? (
                    <ChartView
                        data={chartData}
                        chartDate={chartDate}
                        chartMetric={chartMetric}
                        setChartMetric={setChartMetric}
                        formatCurrency={formatCurrency}
                        formatQuantity={formatQuantity}
                    />
                ) : (
                    <BtcTableView
                        data={btcHistories}
                        selectedCoin={selectedBtcCoin}
                        onSelectCoin={(coin: string) => {
                            setSelectedBtcCoin(coin);
                        }}
                        formatCurrency={formatCurrency}
                        onRefresh={() => fetchBtcHistories()}
                    />
                )}
            </div>
        </div>
    );
}

const ChartView = ({ data, chartDate, chartMetric, setChartMetric, formatCurrency, formatQuantity }: { data: any[], chartDate: string, chartMetric: string, setChartMetric: (m: 'amount' | 'quantity') => void, formatCurrency: any, formatQuantity: any }) => {
    const [statMode, setStatMode] = useState<'history' | 'realtime'>('history');
    const [sortBy, setSortBy] = useState<'name' | 'value'>('value');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const filteredData = useMemo(() => {
        return data.filter(item => Math.abs(item.value) >= 0.0001);
    }, [data]);

    const [selectedCoins, setSelectedCoins] = useState<Set<string>>(new Set(filteredData.map(d => d.name)));

    useEffect(() => {
        setSelectedCoins(new Set(filteredData.map(d => d.name)));
    }, [filteredData]);

    const toggleCoin = (name: string) => {
        const newSet = new Set(selectedCoins);
        if (newSet.has(name)) {
            newSet.delete(name);
        } else {
            newSet.add(name);
        }
        setSelectedCoins(newSet);
    };

    const sortedFullData = useMemo(() => {
        return [...filteredData].sort((a, b) => {
            if (sortBy === 'name') {
                return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
            } else {
                const valA = statMode === 'history' ? a.value : (chartMetric === 'amount' ? a.currentValue : a.currentPrice);
                const valB = statMode === 'history' ? b.value : (chartMetric === 'amount' ? b.currentValue : b.currentPrice);
                return sortOrder === 'asc' ? valA - valB : valB - valA;
            }
        });
    }, [filteredData, sortBy, sortOrder]);

    const filteredForChart = useMemo(() => {
        return sortedFullData.filter(item => selectedCoins.has(item.name));
    }, [sortedFullData, selectedCoins]);

    const totalHistoryCost = filteredForChart.reduce((sum, item) => sum + item.costBasis, 0);
    const totalCurrentValuation = filteredForChart.reduce((sum, item) => sum + item.currentValue, 0);

    // For sorting and list display, we still might use displayTotal if it's based on the selected metric, 
    // but the user wants the PIE CHART and TOTAL SUM at the bottom to be monetary.
    const displayTotal = statMode === 'history' ? totalHistoryCost : totalCurrentValuation;

    const handleSort = (key: 'name' | 'value') => {
        if (sortBy === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(key);
            setSortOrder('desc');
        }
    };

    const getCoordinatesForPercent = (percent: number) => {
        const x = Math.cos(2 * Math.PI * percent);
        const y = Math.sin(2 * Math.PI * percent);
        return [x, y];
    };

    let cumulativePercent = 0;

    if (data.length === 0) {
        return (
            <div className="glass-card" style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
                    <BarChart2 size={64} style={{ opacity: 0.1 }} />
                </div>
                <p style={{ fontSize: '1.2rem' }}>해당 날짜({chartDate})까지의 데이터가 없습니다.</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card"
            style={{
                padding: '32px',
                borderRadius: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                position: 'relative',
                width: '100%'
            }}
        >
            {/* Top Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                    <h3 style={{ fontSize: '1.45rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                        코인별 누적 합산
                    </h3>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '0.88rem' }}>기준일: {chartDate} 이전 데이터</p>
                </div>

                {/* Tab Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {/* View Mode Tab (누적합산 vs 실시간평가) */}
                    <div style={{
                        display: 'inline-flex',
                        background: '#f1f5f9',
                        borderRadius: '12px',
                        padding: '4px',
                        border: '1px solid #e2e8f0',
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.03)'
                    }}>
                        <button
                            type="button"
                            onClick={() => setStatMode('history')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '9px',
                                fontSize: '0.88rem',
                                fontWeight: statMode === 'history' ? 700 : 500,
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: statMode === 'history' ? '#ffffff' : 'transparent',
                                color: statMode === 'history' ? '#ef4444' : '#64748b',
                                boxShadow: statMode === 'history' ? '0 2px 6px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)' : 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span>📊</span> 누적합산 (History)
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatMode('realtime')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '9px',
                                fontSize: '0.88rem',
                                fontWeight: statMode === 'realtime' ? 700 : 500,
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: statMode === 'realtime' ? '#ffffff' : 'transparent',
                                color: statMode === 'realtime' ? '#ef4444' : '#64748b',
                                boxShadow: statMode === 'realtime' ? '0 2px 6px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)' : 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span>⚡</span> 실시간평가 (Current)
                        </button>
                    </div>

                    {/* Metric Unit Tab (금액 vs 수량) */}
                    <div style={{
                        display: 'inline-flex',
                        background: '#f1f5f9',
                        borderRadius: '12px',
                        padding: '4px',
                        border: '1px solid #e2e8f0',
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.03)'
                    }}>
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setChartMetric('amount'); }}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '9px',
                                fontSize: '0.88rem',
                                fontWeight: chartMetric === 'amount' ? 700 : 500,
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: chartMetric === 'amount' ? '#2563eb' : 'transparent',
                                color: chartMetric === 'amount' ? '#ffffff' : '#64748b',
                                boxShadow: chartMetric === 'amount' ? '0 2px 6px rgba(37,99,235,0.3)' : 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span>₩</span> 금액
                        </button>
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setChartMetric('quantity'); }}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '9px',
                                fontSize: '0.88rem',
                                fontWeight: chartMetric === 'quantity' ? 700 : 500,
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: chartMetric === 'quantity' ? '#2563eb' : 'transparent',
                                color: chartMetric === 'quantity' ? '#ffffff' : '#64748b',
                                boxShadow: chartMetric === 'quantity' ? '0 2px 6px rgba(37,99,235,0.3)' : 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span>🪙</span> 수량
                        </button>
                    </div>
                </div>
            </div>

            {/* List & Content Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                {/* Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px 10px 8px', borderBottom: '1px solid #e2e8f0', marginBottom: '4px' }}>
                    <button
                        onClick={() => handleSort('name')}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', padding: 0 }}
                    >
                        코인
                        {sortBy === 'name' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                    </button>
                    <button
                        onClick={() => handleSort('value')}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', padding: 0 }}
                    >
                        {statMode === 'history'
                            ? (chartMetric === 'amount' ? '누적금액' : '누적수량')
                            : (chartMetric === 'amount' ? '현재가치' : '현재수량')}
                        {sortBy === 'value' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                    </button>
                </div>

                {/* Coin Rows */}
                <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                    {sortedFullData.map((item) => (
                        <div key={item.name}
                            onClick={() => toggleCoin(item.name)}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                cursor: 'pointer',
                                padding: '8px 12px',
                                borderRadius: '10px',
                                background: selectedCoins.has(item.name) ? 'rgba(0,0,0,0.015)' : 'transparent',
                                border: '1px solid',
                                borderColor: selectedCoins.has(item.name) ? '#f1f5f9' : 'transparent',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <input
                                    type="checkbox"
                                    checked={selectedCoins.has(item.name)}
                                    onChange={() => { }}
                                    style={{ cursor: 'pointer', accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                                />
                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: item.color }} />
                                <span style={{ fontWeight: 600, fontSize: '0.95rem', color: selectedCoins.has(item.name) ? 'var(--text-main)' : 'var(--text-muted)' }}>{item.name}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'flex-end' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500 }}>
                                            {selectedCoins.has(item.name)
                                                ? (((statMode === 'history' ? item.costBasis : item.currentValue) / (statMode === 'history' ? totalHistoryCost : totalCurrentValuation || 1)) * 100).toFixed(1)
                                                : '0.0'}%
                                        </span>
                                        <span style={{ fontWeight: 700, fontSize: '0.98rem', color: selectedCoins.has(item.name) ? 'var(--text-main)' : 'var(--text-muted)' }}>
                                            {statMode === 'history'
                                                ? (chartMetric === 'quantity' ? formatQuantity(item.heldQuantity) + '개' : formatCurrency(item.costBasis) + '원')
                                                : (chartMetric === 'amount' ? formatCurrency(item.currentValue) + '원' : formatQuantity(item.heldQuantity) + '개')
                                            }
                                        </span>
                                    </div>
                                    {statMode === 'realtime' && (
                                        <div style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                                            {chartMetric === 'amount' ? (
                                                <span style={{ color: item.currentValue >= item.costBasis ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                                                    {item.currentValue >= item.costBasis ? '▲' : '▼'}
                                                    {formatCurrency(Math.abs(item.currentValue - item.costBasis))}원
                                                    ({(((item.currentValue - item.costBasis) / (Math.abs(item.costBasis) || 1)) * 100).toFixed(2)}%)
                                                </span>
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)' }}>
                                                    현재가: {formatCurrency(item.currentPrice)}원
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Total Value Summary Box */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginTop: '12px',
                    padding: '16px 20px',
                    borderRadius: '14px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#475569' }}>선택 합산 총계 (Total Value)</span>
                        <span style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--primary)' }}>
                            {statMode === 'history' ? formatCurrency(totalHistoryCost) : formatCurrency(totalCurrentValuation)}원
                        </span>
                    </div>
                    {statMode === 'realtime' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px dashed #cbd5e1' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>총 평가손익:</span>
                            <span style={{ fontWeight: 700, fontSize: '1rem', color: totalCurrentValuation >= totalHistoryCost ? '#10b981' : '#ef4444' }}>
                                {totalCurrentValuation >= totalHistoryCost ? '▲' : '▼'}
                                {formatCurrency(Math.abs(totalCurrentValuation - totalHistoryCost))}원
                                ({(((totalCurrentValuation - totalHistoryCost) / (Math.abs(totalHistoryCost) || 1)) * 100).toFixed(2)}%)
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

const SUPPORTED_MARKET_COINS = ['BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'XLM', 'WLD', 'HYPER', 'ETC'];

const BtcTableView = ({
    data,
    selectedCoin,
    onSelectCoin,
    formatCurrency,
    onRefresh
}: {
    data: any[],
    selectedCoin: string,
    onSelectCoin: (coin: string) => void,
    formatCurrency: any,
    onRefresh: () => void
}) => {
    const [syncing, setSyncing] = useState(false);
    const [syncingAll, setSyncingAll] = useState(false);
    const [searchDate, setSearchDate] = useState('');
    const [addDate, setAddDate] = useState('');
    const [addingDate, setAddingDate] = useState(false);
    const [syncCoin, setSyncCoin] = useState(selectedCoin);

    // ── 투자 비교 계산기 상태 ──
    const [calcBuyDate, setCalcBuyDate] = useState('');
    const [calcEvalDate, setCalcEvalDate] = useState('');
    const [calcCoin1, setCalcCoin1] = useState('BTC');
    const [calcCoin2, setCalcCoin2] = useState('ETH');
    const [calcAmount, setCalcAmount] = useState('100000000'); // 1억

    // 피벗 데이터 구성: { date -> { coin -> { id, price } } }
    const { allDates, pivotMap } = useMemo(() => {
        const map: Record<string, Record<string, { id: number; price: string }>> = {};
        const dateSet = new Set<string>();
        for (const item of data) {
            const d = item.date as string;
            const c = (item.coin as string) || 'BTC';
            if (!map[d]) map[d] = {};
            map[d][c] = { id: item.id, price: item.price };
            dateSet.add(d);
        }
        const sortedDates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));
        return { allDates: sortedDates, pivotMap: map };
    }, [data]);

    const filteredDates = useMemo(() => {
        if (!searchDate.trim()) return allDates;
        return allDates.filter(d => d.includes(searchDate.trim()));
    }, [allDates, searchDate]);

    // 인라인 편집 상태 (date+coin 키로 관리)
    const [editing, setEditing] = useState<{ date: string; coin: string; id: number; price: string } | null>(null);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!editing) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/trade-history/btc-market/${editing.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ price: editing.price })
            });
            if (res.ok) { setEditing(null); onRefresh(); }
        } catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    const handleAddDateSync = async () => {
        const trimmed = addDate.trim();
        if (!trimmed || !/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
            alert('날짜 형식을 확인해주세요 (예: 2026-11-18)');
            return;
        }
        setAddingDate(true);
        try {
            const res = await fetch(`/api/trade-history/btc-market/sync?coin=${syncCoin}&date=${trimmed}`, { method: 'POST' });
            const result = await res.json();
            if (res.ok && result.success) {
                alert(`✅ ${syncCoin} ${trimmed} 시세 등록 완료`);
                setAddDate('');
                onRefresh();
            } else {
                alert(`등록 실패: ${result.message || '오류'}`);
            }
        } catch (e) { alert('오류가 발생했습니다.'); }
        finally { setAddingDate(false); }
    };

    const handleSyncAll = async () => {
        const targetDate = searchDate.trim();
        if (targetDate) {
            if (!confirm(`${targetDate} 날짜의 9개 코인 시세를 동기화하시겠습니까?`)) return;
            setSyncingAll(true);
            try {
                const res = await fetch(`/api/trade-history/btc-market/sync-all?date=${encodeURIComponent(targetDate)}`, { method: 'POST' });
                if (res.ok) { alert(`✅ ${targetDate} 전체 코인(9종) 동기화 완료!`); onRefresh(); }
                else alert('동기화 실패');
            } catch (e) { alert('오류가 발생했습니다.'); }
            finally { setSyncingAll(false); }
            return;
        }
        if (!confirm('등록된 모든 날짜의 9개 코인 시세를 일괄 동기화하시겠습니까?\n(10~20초 소요)')) return;
        setSyncingAll(true);
        try {
            const res = await fetch('/api/trade-history/btc-market/sync-all', { method: 'POST' });
            if (res.ok) { alert('전체 동기화 완료!'); onRefresh(); }
            else alert('동기화 실패');
        } catch (e) { alert('오류가 발생했습니다.'); }
        finally { setSyncingAll(false); }
    };

    const handleSyncCoin = async (coin: string) => {
        setSyncing(true);
        try {
            const res = await fetch(`/api/trade-history/btc-market/sync?coin=${coin}`, { method: 'POST' });
            if (res.ok) { alert(`${coin} 시세 동기화 완료!`); onRefresh(); }
            else alert('동기화 실패');
        } catch (e) { alert('오류가 발생했습니다.'); }
        finally { setSyncing(false); }
    };

    const thStyle: React.CSSProperties = {
        padding: '12px 14px',
        textAlign: 'right',
        fontWeight: 700,
        fontSize: '0.82rem',
        color: 'var(--text-muted)',
        whiteSpace: 'nowrap',
        borderBottom: '2px solid var(--glass-border)',
        background: '#f8f8f8',
        position: 'sticky',
        top: 0,
    };

    // ── 투자 비교 계산 ──
    const calcResult = useMemo(() => {
        if (!calcBuyDate || !calcEvalDate || calcCoin1 === calcCoin2) return null;
        const amount = parseFloat(calcAmount.replace(/,/g, '')) || 100_000_000;

        const getPrice = (date: string, coin: string) => {
            const p = pivotMap[date]?.[coin]?.price;
            return p ? parseFloat(p) : 0;
        };

        const buyP1 = getPrice(calcBuyDate, calcCoin1);
        const buyP2 = getPrice(calcBuyDate, calcCoin2);
        const evalP1 = getPrice(calcEvalDate, calcCoin1);
        const evalP2 = getPrice(calcEvalDate, calcCoin2);

        if (!buyP1 || !buyP2) return null;

        const qty1 = amount / buyP1;
        const qty2 = amount / buyP2;

        const evalV1 = evalP1 > 0 ? qty1 * evalP1 : null;
        const evalV2 = evalP2 > 0 ? qty2 * evalP2 : null;

        const totalEval = (evalV1 ?? 0) + (evalV2 ?? 0);
        const ratio1 = totalEval > 0 && evalV1 != null ? (evalV1 / totalEval) * 100 : null;
        const ratio2 = totalEval > 0 && evalV2 != null ? (evalV2 / totalEval) * 100 : null;

        // GCD 정수비 계산
        const gcd = (a: number, b: number): number => b < 0.0001 ? a : gcd(b, a % b);
        let ratioStr = '';
        if (ratio1 != null && ratio2 != null) {
            const g = gcd(ratio1, ratio2);
            const r1 = Math.round(ratio1 / g);
            const r2 = Math.round(ratio2 / g);
            ratioStr = `${r1} : ${r2}`;
        }

        return { amount, qty1, qty2, buyP1, buyP2, evalP1, evalP2, evalV1, evalV2, ratio1, ratio2, ratioStr, totalEval };
    }, [calcBuyDate, calcEvalDate, calcCoin1, calcCoin2, calcAmount, pivotMap]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{ borderRadius: '16px', overflow: 'hidden' }}
        >
            {/* 상단 액션 바 */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--glass-border)', background: '#fafafa', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>코인 시세 현황 (일자별 × 코인별)</h3>
                    <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        총 {filteredDates.length}개 날짜 • 셀 클릭으로 직접 수정 가능
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                        type="date"
                        value={searchDate}
                        onChange={e => setSearchDate(e.target.value)}
                        className="input-control"
                        style={{ padding: '7px 12px', fontSize: '0.83rem', width: '165px' }}
                        title="클릭하여 날짜 선택"
                    />
                    {searchDate && (
                        <button
                            onClick={() => setSearchDate('')}
                            className="btn btn-secondary"
                            style={{ fontSize: '0.8rem', padding: '7px 10px' }}
                        >
                            전체
                        </button>
                    )}
                    <button
                        onClick={handleSyncAll}
                        disabled={syncing || syncingAll}
                        className="btn btn-primary"
                        style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.83rem', padding: '8px 16px', fontWeight: 700 }}
                        title="등록된 날짜들에 대해 9종 코인 시세를 일괄 동기화합니다"
                    >
                        <RefreshCw size={14} className={syncingAll ? 'animate-spin' : ''} />
                        {syncingAll ? '동기화 중...' : '전체 코인 일괄 동기화 (9종)'}
                    </button>
                </div>
            </div>

            {/* 날짜 직접 등록 */}
            <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--glass-border)', background: 'rgba(99,102,241,0.04)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)', fontWeight: 600 }}>📅 날짜 직접 등록:</span>
                <input
                    type="date"
                    value={addDate}
                    onChange={e => setAddDate(e.target.value)}
                    className="input-control"
                    style={{ padding: '6px 10px', fontSize: '0.83rem', width: '160px' }}
                />
                <select
                    value={syncCoin}
                    onChange={e => setSyncCoin(e.target.value)}
                    className="input-control"
                    style={{ padding: '6px 10px', fontSize: '0.83rem', width: '100px', color: 'black' }}
                >
                    {SUPPORTED_MARKET_COINS.map(c => <option key={c} value={c} style={{ color: 'black' }}>{c}</option>)}
                </select>
                <button
                    onClick={handleAddDateSync}
                    disabled={addingDate}
                    className="btn btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.83rem', padding: '6px 14px', border: '1px solid var(--primary)', color: 'var(--primary)', fontWeight: 600 }}
                >
                    <RefreshCw size={13} className={addingDate ? 'animate-spin' : ''} />
                    {addingDate ? '등록 중...' : '시세 가져오기'}
                </button>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>날짜 + 코인 선택 후 버튼 클릭 → Upbit에서 해당 날짜 시세 등록</span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {SUPPORTED_MARKET_COINS.map(c => (
                        <button
                            key={c}
                            onClick={() => handleSyncCoin(c)}
                            disabled={syncing || syncingAll}
                            className="btn btn-secondary"
                            style={{ fontSize: '0.75rem', padding: '4px 10px', border: '1px solid var(--glass-border)' }}
                            title={`${c} 시세만 동기화`}
                        >
                            <RefreshCw size={11} style={{ display: 'inline', marginRight: 4 }} />
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── 투자 비교 계산기 패널 ── */}
            <div style={{ padding: '20px 24px', borderBottom: '2px solid var(--glass-border)', background: 'linear-gradient(135deg, rgba(255,77,77,0.04) 0%, rgba(99,102,241,0.06) 100%)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <span style={{ fontSize: '1.1rem' }}>📊</span>
                    <h4 style={{ margin: 0, fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>투자 비교 계산기</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '4px' }}>동일 금액으로 두 코인을 샀을 때, 다른 날짜 기준으로 비율을 비교합니다</span>
                </div>

                {/* 입력 행 */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>💰 투자금액 (1인당)</label>
                        <input
                            type="text"
                            value={Number(calcAmount).toLocaleString('ko-KR')}
                            onChange={e => setCalcAmount(e.target.value.replace(/,/g, ''))}
                            className="input-control"
                            style={{ padding: '7px 10px', fontSize: '0.85rem', width: '140px', textAlign: 'right' }}
                            placeholder="100000000"
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>📅 매수 날짜</label>
                        <select
                            value={calcBuyDate}
                            onChange={e => setCalcBuyDate(e.target.value)}
                            className="input-control"
                            style={{ padding: '7px 10px', fontSize: '0.85rem', width: '155px', color: 'black' }}
                        >
                            <option value="" style={{ color: 'black' }}>날짜 선택</option>
                            {allDates.map(d => <option key={d} value={d} style={{ color: 'black' }}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>📅 평가 날짜</label>
                        <select
                            value={calcEvalDate}
                            onChange={e => setCalcEvalDate(e.target.value)}
                            className="input-control"
                            style={{ padding: '7px 10px', fontSize: '0.85rem', width: '155px', color: 'black' }}
                        >
                            <option value="" style={{ color: 'black' }}>날짜 선택</option>
                            {allDates.map(d => <option key={d} value={d} style={{ color: 'black' }}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>코인 A</label>
                        <select
                            value={calcCoin1}
                            onChange={e => setCalcCoin1(e.target.value)}
                            className="input-control"
                            style={{ padding: '7px 10px', fontSize: '0.85rem', width: '110px', color: 'black' }}
                        >
                            {SUPPORTED_MARKET_COINS.filter(c => c !== calcCoin2).map(c => <option key={c} value={c} style={{ color: 'black' }}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>코인 B</label>
                        <select
                            value={calcCoin2}
                            onChange={e => setCalcCoin2(e.target.value)}
                            className="input-control"
                            style={{ padding: '7px 10px', fontSize: '0.85rem', width: '110px', color: 'black' }}
                        >
                            {SUPPORTED_MARKET_COINS.filter(c => c !== calcCoin1).map(c => <option key={c} value={c} style={{ color: 'black' }}>{c}</option>)}
                        </select>
                    </div>
                </div>

                {/* 결과 출력 */}
                {calcResult && (
                    <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>

                        {/* 매수 날짜 카드 */}
                        <div style={{ flex: '1 1 300px', background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid var(--glass-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '10px', textTransform: 'uppercase' }}>
                                📅 매수 날짜: {calcBuyDate} (초기 투자)
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                {[{ coin: calcCoin1, price: calcResult.buyP1, qty: calcResult.qty1 }, { coin: calcCoin2, price: calcResult.buyP2, qty: calcResult.qty2 }].map(({ coin, price, qty }) => (
                                    <div key={coin} style={{ flex: 1, background: 'rgba(255,77,77,0.05)', borderRadius: '8px', padding: '12px', textAlign: 'center', border: '1px solid rgba(255,77,77,0.15)' }}>
                                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1rem', marginBottom: '4px' }}>{coin}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>{formatCurrency(price)} KRW</div>
                                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                            {new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format(qty)} 개
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            {(calcResult.amount / 1_0000_0000).toFixed(0)}억 투자
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: '12px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', padding: '8px' }}>
                                초기 비율: <span style={{ color: 'var(--primary)' }}>50 : 50</span>
                            </div>
                        </div>

                        {/* 화살표 */}
                        <div style={{ display: 'flex', alignItems: 'center', fontSize: '1.5rem', color: 'var(--text-muted)', flexShrink: 0, padding: '0 4px' }}>→</div>

                        {/* 평가 날짜 카드 */}
                        <div style={{ flex: '1 1 300px', background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid var(--glass-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '10px', textTransform: 'uppercase' }}>
                                📅 평가 날짜: {calcEvalDate} (현재 환산)
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                {[{ coin: calcCoin1, evalPrice: calcResult.evalP1, evalV: calcResult.evalV1, qty: calcResult.qty1, ratio: calcResult.ratio1 },
                                { coin: calcCoin2, evalPrice: calcResult.evalP2, evalV: calcResult.evalV2, qty: calcResult.qty2, ratio: calcResult.ratio2 }].map(({ coin, evalPrice, evalV, qty, ratio }) => (
                                    <div key={coin} style={{
                                        flex: 1, borderRadius: '8px', padding: '12px', textAlign: 'center',
                                        background: evalV != null ? (evalV >= calcResult.amount ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)') : 'rgba(0,0,0,0.03)',
                                        border: evalV != null ? `1px solid ${evalV >= calcResult.amount ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}` : '1px solid var(--glass-border)'
                                    }}>
                                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1rem', marginBottom: '4px' }}>{coin}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                            {evalPrice > 0 ? `${formatCurrency(evalPrice)} KRW` : '—'}
                                        </div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                                            {new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 4 }).format(qty)} 개
                                        </div>
                                        {evalV != null ? (
                                            <>
                                                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: evalV >= calcResult.amount ? '#10b981' : '#ef4444' }}>
                                                    {formatCurrency(evalV)} 원
                                                </div>
                                                <div style={{ fontSize: '0.78rem', marginTop: '3px', color: evalV >= calcResult.amount ? '#10b981' : '#ef4444' }}>
                                                    {evalV >= calcResult.amount ? '▲' : '▼'} {(((evalV - calcResult.amount) / calcResult.amount) * 100).toFixed(1)}%
                                                </div>
                                                {ratio != null && (
                                                    <div style={{ marginTop: '6px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', background: 'rgba(255,255,255,0.7)', borderRadius: '4px', padding: '3px 6px' }}>
                                                        비중 {ratio.toFixed(1)}%
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>시세 없음</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {calcResult.ratioStr && (
                                <div style={{ marginTop: '12px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', background: 'rgba(16,185,129,0.08)', borderRadius: '8px', padding: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>
                                    평가 비율:&nbsp;
                                    <span style={{ color: 'var(--primary)' }}>{calcCoin1}</span>
                                    <span style={{ color: 'var(--text-main)', margin: '0 6px' }}>vs</span>
                                    <span style={{ color: '#3b82f6' }}>{calcCoin2}</span>
                                    <span style={{ marginLeft: '10px', fontSize: '1.05rem', letterSpacing: '0.05em' }}>{calcResult.ratioStr}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {(!calcBuyDate || !calcEvalDate) && (
                    <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(0,0,0,0.03)', borderRadius: '8px', fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                        💡 매수 날짜와 평가 날짜를 모두 선택하면 계산 결과가 나타납니다.
                    </div>
                )}
                {calcBuyDate && calcEvalDate && !calcResult && (
                    <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(255,100,0,0.05)', borderRadius: '8px', fontSize: '0.82rem', color: '#ef4444', textAlign: 'center' }}>
                        ⚠️ 선택한 날짜에 두 코인의 시세 데이터가 없습니다. 위 테이블에서 해당 날짜 시세를 먼저 등록해주세요.
                    </div>
                )}
            </div>

            {/* 피벗 테이블 */}
            <div style={{ overflowX: 'auto', maxHeight: '70vh', overflowY: 'auto' }}>
                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                    <thead>
                        <tr>
                            <th style={{ ...thStyle, textAlign: 'left', position: 'sticky', left: 0, zIndex: 2, background: '#f4f4f4' }}>
                                일자 (Date)
                            </th>
                            {SUPPORTED_MARKET_COINS.map(c => (
                                <th key={c} style={thStyle}>{c}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDates.length === 0 ? (
                            <tr>
                                <td colSpan={SUPPORTED_MARKET_COINS.length + 1} style={{ padding: '50px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    등록된 시세 데이터가 없습니다. 상단의 <b>[날짜 직접 등록]</b>으로 시세를 가져오세요.
                                </td>
                            </tr>
                        ) : (
                            filteredDates.map(date => (
                                <tr key={date} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                    <td style={{
                                        padding: '11px 16px',
                                        fontWeight: 600,
                                        fontSize: '0.88rem',
                                        color: 'var(--text-main)',
                                        whiteSpace: 'nowrap',
                                        position: 'sticky',
                                        left: 0,
                                        background: '#fff',
                                        zIndex: 1,
                                        borderRight: '1px solid var(--glass-border)'
                                    }}>
                                        {date}
                                    </td>
                                    {SUPPORTED_MARKET_COINS.map(coin => {
                                        const cell = pivotMap[date]?.[coin];
                                        const isEditing = editing?.date === date && editing?.coin === coin;
                                        return (
                                            <td key={coin} style={{ padding: '8px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                {isEditing ? (
                                                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                        <input
                                                            type="text"
                                                            value={editing.price}
                                                            onChange={e => setEditing({ ...editing, price: e.target.value })}
                                                            autoFocus
                                                            className="input-control"
                                                            style={{ width: '120px', textAlign: 'right', fontSize: '0.82rem', padding: '4px 8px' }}
                                                        />
                                                        <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ color: '#fff', padding: '4px 8px', fontSize: '0.75rem' }}>
                                                            {saving ? '...' : '저장'}
                                                        </button>
                                                        <button onClick={() => setEditing(null)} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>취소</button>
                                                    </div>
                                                ) : cell ? (
                                                    <div
                                                        onClick={() => setEditing({ date, coin, id: cell.id, price: cell.price })}
                                                        title="클릭하여 수정"
                                                        style={{
                                                            cursor: 'pointer',
                                                            fontWeight: 700,
                                                            color: parseFloat(cell.price) > 0 ? 'var(--primary)' : 'var(--text-muted)',
                                                            fontSize: '0.88rem'
                                                        }}
                                                    >
                                                        {parseFloat(cell.price) > 0
                                                            ? formatCurrency(parseFloat(cell.price))
                                                            : <span style={{ opacity: 0.4, fontSize: '0.78rem' }}>0</span>
                                                        }
                                                    </div>
                                                ) : (
                                                    <span style={{ color: 'var(--text-muted)', opacity: 0.3, fontSize: '0.78rem' }}>—</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};
