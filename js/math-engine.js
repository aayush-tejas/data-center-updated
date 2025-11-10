// Deterministic math engine for data center sizing and optimization
// Provides more accurate power, cooling, cost, carbon, and load-balancing calculations
(function(global){
  class DataCenterMath {
    constructor(params={}){
      // Inputs
      this.racks = params.racks ?? 24;               // count
      this.densityKW = params.densityKW ?? 15;       // kW per rack (IT load)
      this.pue = params.pue ?? 1.35;                 // default PUE baseline
      this.coolingType = params.coolingType ?? 'air';
      this.redundancy = params.redundancy ?? 'n+1';   // 'n', 'n+1', '2n'
      this.tier = params.tier ?? '3';
      this.utilization = params.utilization ?? 0.75;  // 0..1 CPU/workload utilization
      this.gridEF = params.gridEF ?? 0.4;            // kgCO2e per kWh (region)
      this.energyCost = params.energyCost ?? 0.12;   // $/kWh
      this.hoursPerYear = 24 * 365;                  // 8760

      // Capex model constants (simple but consistent)
      this.capexPerRack = params.capexPerRack ?? 55000;   // $ per rack infrastructure
      this.powerCapexPerKW = params.powerCapexPerKW ?? 800; // $ per facility kW (UPS, switchgear)
      this.coolingCapexPerKW = params.coolingCapexPerKW ?? 600; // $ per cooling kW

      // Cooling EER/partial PUE adjustments
      this.coolingAdj = {
        air: 1.0,
        hybrid: 0.92,
        liquid: 0.88,
        immersion: 0.82
      };

      // Redundancy overhead factor (facility power sizing multiplier)
      this.redundancyAdj = {
        'n': 1.0,
        'n+1': 1.15,
        '2n': 2.0
      };
    }

    // Compute IT load (kW)
    get itKW(){
      return this.racks * this.densityKW * this.utilization;
    }

    // Effective PUE based on cooling type and optional AI optimization effect
    effectivePUE(aiOptimization=false){
      const base = this.pue * (this.coolingAdj[this.coolingType] || 1.0);
      return aiOptimization ? Math.max(1.05, base * 0.96) : base; // AI improves ~4%
    }

    // Facility power (kW)
    facilityKW(aiOptimization=false){
      return this.itKW * this.effectivePUE(aiOptimization);
    }

    // Cooling load (kW) approximated as facility - IT (non-IT overhead)
    coolingKW(aiOptimization=false){
      return Math.max(0, this.facilityKW(aiOptimization) - this.itKW);
    }

    // Annual energy (kWh)
    annualKWh(aiOptimization=false){
      return this.facilityKW(aiOptimization) * this.hoursPerYear;
    }

    // Opex energy cost ($/yr)
    annualEnergyCostUSD(aiOptimization=false){
      return this.annualKWh(aiOptimization) * this.energyCost;
    }

    // Carbon emissions (metric tons CO2e per year)
    annualCarbonTons(aiOptimization=false){
      return (this.annualKWh(aiOptimization) * this.gridEF) / 1000; // kg -> tons
    }

    // Sizing for redundancy (kW)
    provisionedFacilityKW(aiOptimization=false){
      return this.facilityKW(aiOptimization) * (this.redundancyAdj[this.redundancy] || 1.0);
    }

    // Capex rough-order estimate (USD)
    capexUSD(aiOptimization=false){
      const infra = this.racks * this.capexPerRack;
      const power = this.provisionedFacilityKW(aiOptimization) * this.powerCapexPerKW;
      const cooling = this.provisionedFacilityKW(aiOptimization) * this.coolingCapexPerKW;
      return infra + power + cooling;
    }

    // 3-year TCO (USD) = Capex + 3*EnergyOpex
    tco3YUSD(aiOptimization=false){
      return this.capexUSD(aiOptimization) + 3 * this.annualEnergyCostUSD(aiOptimization);
    }

    // Footprint estimate (sq ft) using hot/cold aisle spacing per rack density
    footprintSqFt(){
      const aisleFactor = this.densityKW >= 20 ? 80 : this.densityKW >= 15 ? 95 : 110; // sq ft per rack
      return this.racks * aisleFactor;
    }

    // Load balancing across rows/PDUs (simple optimizer)
    // Returns distribution array per row (rows x cols close to square), with variance
    balanceRacks(rows, cols){
      const total = this.racks;
      const grid = Array.from({length: rows}, () => Array(cols).fill(0));
      let remaining = total;
      let r = 0, c = 0;
      // Greedy snake fill to balance
      while (remaining > 0){
        grid[r][c]++;
        remaining--;
        if (r % 2 === 0) { // left to right then right to left
          if (c < cols - 1) c++; else r++;
        } else {
          if (c > 0) c--; else r++;
        }
        if (r >= rows) r = 0; // wrap
      }
      // variance of row loads
      const rowLoads = grid.map(row => row.reduce((a,b)=>a+b,0));
      const avg = rowLoads.reduce((a,b)=>a+b,0)/rowLoads.length;
      const variance = rowLoads.reduce((a,b)=>a + Math.pow(b-avg,2), 0)/rowLoads.length;
      return { grid, rowVariance: variance };
    }
  }

  global.DataCenterMath = DataCenterMath;
})(window);
