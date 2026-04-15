import { Engine } from './engine.js';

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    
    const engine = new Engine();
    const uploadBtn = document.getElementById('uploadBtn');
    const aiOverlay = document.getElementById('aiOverlay');
    const dataTable = document.getElementById('dataTable');
    const emptyState = document.getElementById('emptyState');
    const totalDisplay = document.getElementById('totalPrice');
    const laborDisplay = document.getElementById('laborPrice');
    const safetyDisplay = document.getElementById('safetyPrice');
    

    const tabs = document.querySelectorAll('.nav-tab');
    const views = {
        'bill-view': document.getElementById('billView'),
        'report-view': document.getElementById('reportView')
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('bg-blue-600/10', 'text-blue-400'));
            tab.classList.add('bg-blue-600/10', 'text-blue-400');
            
            const target = tab.dataset.target;
            Object.values(views).forEach(v => v.classList.add('hidden'));
            views[target].classList.remove('hidden');
        });
    });

    uploadBtn.addEventListener('click', async () => {
        aiOverlay.classList.remove('hidden');
        const steps = [
            document.getElementById('step1'),
            document.getElementById('step2'),
            document.getElementById('step3')
        ];
        
        steps.forEach(s => {
            s.classList.add('opacity-40');
            s.querySelector('.progress-bar').style.width = '0%';
        });

        for (let i = 0; i < steps.length; i++) {
            steps[i].classList.remove('opacity-40');
            steps[i].classList.add('opacity-100');
            await animateProgress(steps[i].querySelector('.progress-bar'), 100, 1000);
            await new Promise(r => setTimeout(r, 200));
        }

        setTimeout(() => {
            aiOverlay.classList.add('hidden');
            const data = engine.getParsedComponents();
            renderData(data);
            renderReports(data);
        }, 500);
    });

    async function animateProgress(el, target, duration) {
        return new Promise(resolve => {
            let start = 0;
            const step = (target / duration) * 16;
            const timer = setInterval(() => {
                start += step;
                if (start >= target) {
                    el.style.width = target + '%';
                    clearInterval(timer);
                    resolve();
                } else {
                    el.style.width = start + '%';
                }
            }, 16);
        });
    }

    function renderData(data) {
        emptyState.classList.add('hidden');
        dataTable.innerHTML = '';
        
        let total = 0;
        let laborTotal = 0;

        data.forEach((item, idx) => {
            const pricing = engine.calculateFullPrice(item);
            total += pricing.totalPrice;
            laborTotal += pricing.laborComponent;
            
            const row = document.createElement('tr');
            row.className = 'border-b border-slate-800/50 group transition-colors hover:bg-slate-800/30 cursor-pointer';
            row.innerHTML = `
                <td class="p-2 border-r border-slate-800 text-slate-500 text-center">${idx + 1}</td>
                <td class="p-2 border-r border-slate-800 font-mono text-blue-400">${item.billCode}</td>
                <td class="p-2 border-r border-slate-800">
                    <div class="bill-row">${item.name}</div>
                    <div class="text-[9px] text-slate-500 mt-0.5">${item.desc}</div>
                </td>
                <td class="p-2 border-r border-slate-800 text-center text-slate-300">${item.unit}</td>
                <td class="p-2 border-r border-slate-800 text-right font-mono text-slate-300">${item.quantity.toFixed(2)}</td>
                <td class="p-2 border-r border-slate-800 text-right font-mono text-blue-300">
                    ${pricing.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td class="p-2 text-right font-mono bg-blue-900/5 text-blue-100">
                    ${pricing.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
            `;
            dataTable.appendChild(row);
        });

        const safetyTotal = total * 0.025;
        total += safetyTotal;

        animateValue(totalDisplay, 0, total, 1000, "¥ ");
        animateValue(laborDisplay, 0, laborTotal, 1000, "¥ ");
        animateValue(safetyDisplay, 0, safetyTotal, 1000, "¥ ");
    }

    function renderReports(data) {
        const reportTable = document.getElementById('reportTable');
        reportTable.innerHTML = '';

        data.forEach((item, idx) => {
            const pricing = engine.calculateFullPrice(item);
            

            const row = document.createElement('tr');
            row.className = 'border-b border-slate-700 bg-slate-900/40 hover:bg-slate-800 transition-colors cursor-pointer report-parent';
            row.innerHTML = `
                <td class="p-2 text-center text-slate-500 border-r border-slate-700">${idx + 1}</td>
                <td class="p-2 font-mono text-blue-400 border-r border-slate-700">${item.billCode}</td>
                <td class="p-2 font-medium border-r border-slate-700 flex items-center gap-2">
                    <i data-lucide="chevron-right" class="w-3 h-3 transition-transform toggle-icon"></i>
                    ${item.name}
                </td>
                <td class="p-2 text-center border-r border-slate-700">${item.unit}</td>
                <td class="p-2 text-right font-mono border-r border-slate-700">${item.quantity}</td>
                <td class="p-2 text-right font-mono border-r border-slate-700">${pricing.unitPrice.toFixed(2)}</td>
                <td class="p-2 text-right font-mono font-bold text-blue-300">${pricing.totalPrice.toFixed(2)}</td>
            `;
            

            const detailRow = document.createElement('tr');
            detailRow.className = 'hidden bg-[#0d131f]';
            detailRow.innerHTML = `
                <td colspan="7" class="p-0">
                    <div class="p-4 border-b border-blue-900/30">
                        <div class="text-[10px] uppercase tracking-wider text-blue-500 mb-2 font-bold">河南省2025版全费用综合单价分析表 (豫建科〔2025〕173号)</div>
                        <table class="w-full text-[10px] border border-slate-700 bg-slate-900/60">
                            <thead>
                                <tr class="bg-slate-800 text-slate-400">
                                    <th class="p-1 border border-slate-700">定额编号</th>
                                    <th class="p-1 border border-slate-700 text-right">人工费'</th>
                                    <th class="p-1 border border-slate-700 text-right">材料费</th>
                                    <th class="p-1 border border-slate-700 text-right">机械费'</th>
                                    <th class="p-1 border border-slate-700 text-right">管理费'</th>
                                    <th class="p-1 border border-slate-700 text-right">利润</th>
                                    <th class="p-1 border border-slate-700 text-right">规费/税金</th>
                                    <th class="p-1 border border-slate-700 text-right">综合单价</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td class="p-1 border border-slate-700 text-blue-400">${item.quota}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.labor.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.material.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.mech.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.admin.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.profit.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right">${pricing.breakdown.tax.toFixed(2)}</td>
                                    <td class="p-1 border border-slate-700 text-right font-bold text-blue-200">${pricing.unitPrice.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>
                        <div class="mt-2 text-[9px] text-slate-500 italic">* 注：人工费'与机械费'已包含按2025新规并入的社会保险费及公积金。</div>
                    </div>
                </td>
            `;

            row.onclick = () => {
                detailRow.classList.toggle('hidden');
                row.querySelector('.toggle-icon').classList.toggle('rotate-90');
            };

            reportTable.appendChild(row);
            reportTable.appendChild(detailRow);
        });
        lucide.createIcons();
    }

    function animateValue(obj, start, end, duration, prefix = "") {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const val = progress * (end - start) + start;
            obj.innerHTML = prefix + val.toLocaleString('en-US', { minimumFractionDigits: 2 });
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    window.exportGCCP = () => {
        const btn = event.target.closest('button');
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i> 正在构建数据包...`;
        lucide.createIcons();
        
        setTimeout(() => {
            btn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i> 导出成功 (GCCP6.0)`;
            lucide.createIcons();
            setTimeout(() => {
                btn.innerHTML = originalText;
                lucide.createIcons();
            }, 2000);
        }, 1500);
    };
});
