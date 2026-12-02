/**
 * Analytics Service for TalentFlow
 * Centralizes data aggregation for the KPI Dashboard and Talent Management.
 */

class AnalyticsService {
  constructor() {
    // Mock DB logic for demo (Real Prisma calls would be used in Production)
    this.employees = [
      { id: '1', name: 'Alice Smith', performance: 3, potential: 3, risk: 12, dept: 'Engineering', trajectory: 'Top Talent' },
      { id: '2', name: 'Bob Jones', performance: 1, potential: 1, risk: 85, dept: 'Sales', trajectory: 'Underperformer' },
      // ... more mock data logic
    ];
  }

  async getDashboardMetrics() {
    // In production: const candidates = await prisma.candidate.count();
    // For demo, providing high-fidelity metrics
    return {
      totalCandidates: 142,
      totalEmployees: 48,
      avgAiScore: 76.5,
      approvalRate: 68.2,
      highRiskCount: 5,
      avgProcessingTime: 12.4 // Days
    };
  }

  async getTalentGridData() {
    // Coordinates mapping for 9-box grid
    // Format: { name, position, x (potential 1-3), y (performance 1-3), risk }
    return [
      { name: 'Sarah Jenkins', role: 'Staff Eng', x: 3, y: 3, risk: 10, factors: ['High Salary', 'Rising Performance'] },
      { name: 'Michael Chen', role: 'Arch Backend', x: 3, y: 2, risk: 45, factors: ['No recent promotion'] },
      { name: 'John Doe', role: 'Support Specialist', x: 1, y: 1, risk: 88, factors: ['Low performance', 'Salary below grade'] },
      // Top Right: Stars
      { name: 'Elena Rodriguez', role: 'Finance Dir', x: 3, y: 3, risk: 5 },
      { name: 'Kuvira Sato', role: 'PM Lead', x: 2, y: 3, risk: 12 },
      { name: 'Marcus Aurelius', role: 'Legal Counsel', x: 3, y: 3, risk: 8 },
    ];
  }

  async getTurnoverHeatmap() {
    return [
      { month: 'Jan', low: 40, med: 5, high: 2 },
      { month: 'Feb', low: 38, med: 7, high: 3 },
      { month: 'Mar', low: 42, med: 4, high: 1 },
      { month: 'Apr', low: 45, med: 2, high: 5 },
    ];
  }

  async predictTrajectory(employeeData, aiEnabled = false) {
    if (!aiEnabled) {
      if (employeeData.performance === 3 && employeeData.potential === 3) return "Rising Star";
      if (employeeData.performance === 1) return "Under Pressure";
      return "Mainstream Professional";
    }
    // Logic for Mistral trajectory prediction
    return "AI Predicted Trajectory";
  }
}

module.exports = new AnalyticsService();
