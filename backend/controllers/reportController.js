const pool = require('../config/db');

const reportController = {
  getAnalytics: async (req, res) => {
    try {
      const { range = 'month', startDate, endDate } = req.query;

      let dateConditionSold = '';
      let dateConditionBought = '';
      const paramsSold = [];
      const paramsBought = [];

      const now = new Date();

      if (startDate && endDate) {
        dateConditionSold = ' AND v.date_sold BETWEEN ? AND ?';
        paramsSold.push(new Date(startDate), new Date(endDate));

        dateConditionBought = ' AND v.date_bought BETWEEN ? AND ?';
        paramsBought.push(new Date(startDate), new Date(endDate));
      } else if (range === 'today') {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
        dateConditionSold = ' AND v.date_sold >= ?';
        paramsSold.push(startOfDay);

        dateConditionBought = ' AND v.date_bought >= ?';
        paramsBought.push(startOfDay);
      } else if (range === 'week') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateConditionSold = ' AND v.date_sold >= ?';
        paramsSold.push(sevenDaysAgo);

        dateConditionBought = ' AND v.date_bought >= ?';
        paramsBought.push(sevenDaysAgo);
      } else if (range === 'month') {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateConditionSold = ' AND v.date_sold >= ?';
        paramsSold.push(thirtyDaysAgo);

        dateConditionBought = ' AND v.date_bought >= ?';
        paramsBought.push(thirtyDaysAgo);
      }
      // 'all' has no date bounds

      // 1. Sold metrics in selected window
      const [soldSummary] = await pool.query(`
        SELECT 
          COUNT(*) as sold_count,
          COALESCE(SUM(v.selling_price), 0) as total_revenue,
          COALESCE(SUM(v.bought_price), 0) as total_sold_cost,
          COALESCE(SUM(v.commission_amount), 0) as total_commissions,
          COALESCE(SUM(v.selling_price - v.bought_price - COALESCE(v.commission_amount, 0)), 0) as net_profit
        FROM vehicles v
        WHERE v.status = 'SOLD' ${dateConditionSold}
      `, paramsSold);

      // 2. Bought metrics in selected window
      const [boughtSummary] = await pool.query(`
        SELECT 
          COUNT(*) as bought_count,
          COALESCE(SUM(v.bought_price), 0) as total_capital_invested
        FROM vehicles v
        WHERE 1=1 ${dateConditionBought}
      `, paramsBought);

      // 3. Current Active Stock (always current snapshot)
      const [stockSummary] = await pool.query(`
        SELECT 
          COUNT(*) as in_stock_count,
          COALESCE(SUM(bought_price), 0) as in_stock_capital,
          COALESCE(SUM(selling_price), 0) as in_stock_quoted_value
        FROM vehicles
        WHERE status = 'AVAILABLE'
      `);

      // 4. Detailed list of sold vehicles in this window
      const [soldVehicles] = await pool.query(`
        SELECT 
          v.id, v.vehicle_name, v.brand, v.model_year, v.registration_number, v.vehicle_type,
          v.bought_price, v.price_code, v.selling_price, 
          COALESCE(v.commission_amount, 0) as commission_amount,
          v.commission_agent_name,
          (v.selling_price - v.bought_price - COALESCE(v.commission_amount, 0)) as net_profit,
          v.date_bought, v.date_sold, v.seller_name, v.seller_phone,
          v.image_base64,
          c.name as customer_name, c.phone as customer_phone
        FROM vehicles v
        LEFT JOIN customers c ON v.customer_id = c.id
        WHERE v.status = 'SOLD' ${dateConditionSold}
        ORDER BY v.date_sold DESC
      `, paramsSold);

      // 5. Recent acquisitions in this window
      const [boughtVehicles] = await pool.query(`
        SELECT 
          v.id, v.vehicle_name, v.brand, v.model_year, v.registration_number, v.vehicle_type,
          v.bought_price, v.price_code, v.selling_price, 
          COALESCE(v.commission_amount, 0) as commission_amount,
          v.commission_agent_name,
          v.date_bought, v.seller_name, v.seller_phone,
          v.status, v.image_base64
        FROM vehicles v
        WHERE 1=1 ${dateConditionBought}
        ORDER BY v.date_bought DESC
      `, paramsBought);

      return res.json({
        success: true,
        range,
        summary: {
          sold_count: Number(soldSummary[0].sold_count || 0),
          total_revenue: Number(soldSummary[0].total_revenue || 0),
          total_sold_cost: Number(soldSummary[0].total_sold_cost || 0),
          total_commissions: Number(soldSummary[0].total_commissions || 0),
          net_profit: Number(soldSummary[0].net_profit || 0),
          bought_count: Number(boughtSummary[0].bought_count || 0),
          total_capital_invested: Number(boughtSummary[0].total_capital_invested || 0),
          current_stock_count: Number(stockSummary[0].in_stock_count || 0),
          current_stock_capital: Number(stockSummary[0].in_stock_capital || 0),
          current_stock_quoted_value: Number(stockSummary[0].in_stock_quoted_value || 0)
        },
        soldVehicles,
        boughtVehicles
      });
    } catch (err) {
      console.error('Report analytics error:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve report analytics.' });
    }
  }
};

module.exports = reportController;
