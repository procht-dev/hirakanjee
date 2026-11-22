import React from 'react';

export default function ActivityHeatmap({ history = [] }) {
  const historyMap = {};
  for (const item of history) {
    historyMap[item.date] = item.count;
  }

  // Generate 16 weeks (112 days) leading up to today in local calendar time
  const cells = [];
  const today = new Date();
  const formatLocalKey = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  for (let i = 111; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const dateStr = formatLocalKey(d);
    const count = historyMap[dateStr] || 0;
    let lvl = '';
    if (count >= 15) lvl = 'lvl-4';
    else if (count >= 8) lvl = 'lvl-3';
    else if (count >= 3) lvl = 'lvl-2';
    else if (count >= 1) lvl = 'lvl-1';

    cells.push({ date: dateStr, count, lvl });
  }

  return (
    <div>
      <div className="heatmap-grid">
        {cells.map((c) => (
          <div
            key={c.date}
            className={`heatmap-cell ${c.lvl}`}
            title={`${c.date}: ${c.count} reviews completed`}
          />
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        <div className="heatmap-cell" />
        <div className="heatmap-cell lvl-1" />
        <div className="heatmap-cell lvl-2" />
        <div className="heatmap-cell lvl-3" />
        <div className="heatmap-cell lvl-4" />
        <span>More</span>
      </div>
    </div>
  );
}

