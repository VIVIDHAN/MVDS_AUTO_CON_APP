const pool = require('../config/db');

const publicVehicleController = {
  // Public vehicle catalog (Available & Booked inventory only)
  // STRICT DATA FIREWALL: No bought_price, price_code, commission, seller details, or dealer notes
  getAll: async (req, res) => {
    try {
      const { category, search, minPrice, maxPrice, sort } = req.query;

      let sql = `
        SELECT 
          v.id, 
          v.vehicle_name, 
          v.brand, 
          v.model_year, 
          v.registration_number, 
          v.vehicle_type, 
          v.selling_price, 
          v.has_battery, 
          v.has_insurance, 
          v.has_fc, 
          v.has_rc, 
          v.status, 
          v.created_at,
          v.image_base64,
          v.images_json
        FROM vehicles v
        WHERE v.status IN ('AVAILABLE', 'BOOKED')
      `;
      const params = [];

      // Category filter (e.g., Cars, Two Wheeler, Tractor, Commercial)
      if (category && category !== 'ALL') {
        sql += ' AND v.vehicle_type = ?';
        params.push(category);
      }

      // Live search filter across name, brand, reg number
      if (search && search.trim()) {
        const term = `%${search.trim()}%`;
        sql += ' AND (v.vehicle_name LIKE ? OR v.brand LIKE ? OR v.registration_number LIKE ?)';
        params.push(term, term, term);
      }

      // Price range filters
      if (minPrice && !isNaN(minPrice)) {
        sql += ' AND v.selling_price >= ?';
        params.push(Number(minPrice));
      }
      if (maxPrice && !isNaN(maxPrice)) {
        sql += ' AND v.selling_price <= ?';
        params.push(Number(maxPrice));
      }

      // Sorting
      if (sort === 'price_asc') {
        sql += ' ORDER BY v.selling_price ASC';
      } else if (sort === 'price_desc') {
        sql += ' ORDER BY v.selling_price DESC';
      } else if (sort === 'year_desc') {
        sql += ' ORDER BY v.model_year DESC, v.id DESC';
      } else {
        sql += ' ORDER BY v.id DESC';
      }

      const [rows] = await pool.query(sql, params);

      return res.json({
        success: true,
        count: rows.length,
        vehicles: rows
      });
    } catch (err) {
      console.error('Public vehicles fetch error:', err);
      return res.status(500).json({
        success: false,
        message: 'Unable to retrieve showroom vehicles. Please try again later.'
      });
    }
  },

  // Single vehicle public detail
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const sql = `
        SELECT 
          v.id, 
          v.vehicle_name, 
          v.brand, 
          v.model_year, 
          v.registration_number, 
          v.vehicle_type, 
          v.selling_price, 
          v.has_battery, 
          v.has_insurance, 
          v.has_fc, 
          v.has_rc, 
          v.status, 
          v.created_at,
          v.image_base64,
          v.images_json
        FROM vehicles v
        WHERE v.id = ? AND v.status IN ('AVAILABLE', 'BOOKED')
        LIMIT 1
      `;

      const [rows] = await pool.query(sql, [id]);

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found or currently unavailable in showroom inventory.'
        });
      }

      return res.json({
        success: true,
        vehicle: rows[0]
      });
    } catch (err) {
      console.error('Public vehicle detail error:', err);
      return res.status(500).json({
        success: false,
        message: 'Unable to retrieve vehicle details.'
      });
    }
  },

  // Dealership public metadata & categories count
  getMeta: async (req, res) => {
    try {
      const [typeCounts] = await pool.query(`
        SELECT vehicle_type, COUNT(*) as count 
        FROM vehicles 
        WHERE status IN ('AVAILABLE', 'BOOKED') 
        GROUP BY vehicle_type
      `);

      const [totalCount] = await pool.query(`
        SELECT COUNT(*) as total_available 
        FROM vehicles 
        WHERE status IN ('AVAILABLE', 'BOOKED')
      `);

      return res.json({
        success: true,
        dealership: {
          name: 'Mani Auto Consulting (MVDS)',
          proprietor: 'M.V. Deena',
          phone: '+917868882003',
          whatsapp: '917868882003',
          address: 'Dharmapuri - Krishnagiri National Highway, Paiyur, Tamil Nadu',
          operating_hours: 'Monday – Sunday: 8:00 AM – 9:00 PM',
          services: [
            'Quality Pre-Owned Vehicles',
            'Tractors & Agricultural Implements',
            'Commercial Pickups & Heavy Vehicles',
            '100% Verified RC Documentation',
            'Easy Ownership Transfer Assistance',
            'Vehicle Exchange & Valuation'
          ]
        },
        inventory_summary: {
          total: totalCount[0]?.total_available || 0,
          categories: typeCounts
        }
      });
    } catch (err) {
      console.error('Public meta error:', err);
      return res.status(500).json({ success: false, message: 'Failed to load showroom info.' });
    }
  }
};

module.exports = publicVehicleController;
