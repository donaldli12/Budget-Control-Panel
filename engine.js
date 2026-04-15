/**
 * Core AI Engineering Engine for Henan Pre-budget System
 * Enhanced for 2025 Yu Jian Ke [2025] No. 173 calculation logic
 */

export class Engine {
    constructor() {
        this.baseRates = {
            adminFeeRate: 0.12,     // 管理费率 12%
            profitRate: 0.08,       // 利润率 8%
            insuranceRate: 0.045,   // 2025新规：并入人工费的规费比例 (4.5%)
            mechInsuranceRate: 0.02, // 并入机械费的规费比例 (2.0%)
            taxRate: 0.09           // 增值税 9%
        };
    }

    getParsedComponents() {
        return [
            {
                billCode: "010503002001",
                name: "现浇混凝土矩形梁",
                desc: "C35, 碎石, 粒径20mm; 泵送; 楼层高度4.2m",
                unit: "m3",
                quantity: 425.8,
                quota: "HA01-03-026",
                baseLabor: 45.2,
                baseMat: 385.5,
                baseMech: 12.4
            },
            {
                billCode: "010401001002",
                name: "实心砖墙",
                desc: "M7.5 混合砂浆; 240厚; 1:3水泥砂浆抹面",
                unit: "m3",
                quantity: 1120.4,
                quota: "HA01-04-001",
                baseLabor: 68.0,
                baseMat: 210.2,
                baseMech: 5.1
            },
            {
                billCode: "010501001001",
                name: "矩形柱",
                desc: "C40 混凝土; 断面 600*600",
                unit: "m3",
                quantity: 185.3,
                quota: "HA01-03-001",
                baseLabor: 52.1,
                baseMat: 410.5,
                baseMech: 18.2
            },
            {
                billCode: "010601001001",
                name: "螺纹钢筋",
                desc: "HRB400; 直径 25mm以内",
                unit: "t",
                quantity: 58.6,
                quota: "HA01-05-001",
                baseLabor: 850.0,
                baseMat: 4200.0,
                baseMech: 120.0
            }
        ];
    }

    /**
     * Implementing 2025 Henan "Six-in-One" Pricing Formula:
     * Full Unit Price Breakdown for Analysis Report
     */
    calculateFullPrice(item) {

        const laborAdj = item.baseLabor * (1 + this.baseRates.insuranceRate);
        const mechAdj = item.baseMech * (1 + this.baseRates.mechInsuranceRate);
        

        const baseForFee = laborAdj + mechAdj;
        const adminFee = baseForFee * this.baseRates.adminFeeRate;
        const profit = baseForFee * this.baseRates.profitRate;
        

        const preTaxUnit = laborAdj + item.baseMat + mechAdj + adminFee + profit;
        

        const taxAmount = preTaxUnit * this.baseRates.taxRate;
        const unitPrice = preTaxUnit + taxAmount;
        
        const totalPrice = unitPrice * item.quantity;

        return {
            unitPrice: unitPrice,
            totalPrice: totalPrice,
            laborComponent: laborAdj * item.quantity,
            breakdown: {
                labor: laborAdj,
                material: item.baseMat,
                mech: mechAdj,
                admin: adminFee,
                profit: profit,
                tax: taxAmount
            }
        };
    }
}
