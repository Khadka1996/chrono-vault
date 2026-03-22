# System Health Monitoring Dashboard

## Overview
A comprehensive real-time system health monitoring dashboard for administrators to track API health, performance metrics, and system status.

**URL**: `http://localhost:3000/admin/health`

## Features

### 📊 Real-Time Monitoring
- **System Status** - Overall health status (Healthy, Degraded, Unhealthy)
- **API Health** - API server status (UP/DOWN)
- **Response Time** - Last API response time in milliseconds
- **Success Rate** - Percentage of successful requests
- **Error Rate** - Percentage of failed requests

### 📈 Performance Metrics
- **Total Events** - Count of all system events in the time range
- **Failed Events** - Count of failed events
- **Average Response Time** - Average time for API responses
- **Unique IPs** - Number of unique IP addresses accessing the system
- **Active Endpoints** - Number of API endpoints being used
- **Last Status Code** - HTTP status code from last health check

### 📉 Historical Data
- **Health Timeline** - Line chart showing response time and success rate trends
- **Last 20 Checks** - Stores historical health data for analysis
- **Performance Trends** - Visual representation of system stability

### 🔧 System Components
- API Server
- Database
- Audit Logging
- Authentication System

Each component displays its operational status in real-time.

### 💡 Performance Indicators
- **Response Time Progress Bar** - Shows API response time health
- **Success Rate Progress Bar** - Shows request success percentage
- **Error Rate Progress Bar** - Shows error percentage
- **API Health Pulse** - Live indicator of API connectivity

### 🤝 Intelligent Recommendations
When system is degraded, shows specific recommendations:
- High error rate detected - Review recent logs
- Slow response times - Optimize database queries
- Very slow response times - Check server resources
- API not responding - Restart API server

## How It Works

### Data Collection
1. Fetches data from `/api/audit/metrics?hours=1` endpoint
2. Calculates health metrics from API response
3. Determines overall status based on:
   - Response time < 5000ms = Healthy
   - Response time > 5000ms = Degraded
   - Response time > 10000ms = Unhealthy
   - Error rate <= 1% = Healthy
   - Error rate > 5% = Degraded
   - Error rate > 10% = Unhealthy

### Health Status Logic
```
HEALTHY    → All systems operational, response times normal, error rates low
DEGRADED   → Some issues detected, slightly elevated response times or errors
UNHEALTHY  → Critical issues, high error rates, very slow response times
```

## Controls & Settings

### Refresh Options
- **Check Now** - Manually trigger immediate health check
- **Auto-refresh** - Toggle automatic health checks every 30 seconds
- **Last Checked** - Shows timestamp of most recent check

### Time Range
- 1 hour (current implementation)
- Can be extended to 24h, 7d, 30d

## Visual Indicators

### Color Coding
- **Green** - Healthy/Operational
- **Yellow** - Degraded/Warning
- **Red** - Unhealthy/Critical
- **Gray** - Unknown/Offline

### Status Icons
- ✅ **Check Circle** - Healthy status
- ⚠️ **Alert Triangle** - Degraded status
- ❌ **X Circle** - Unhealthy status
- 🟢 **Pulsing Dot** - Live/Online indicator

## Integration Points

### Backend Endpoint Used
- `GET /api/audit/metrics?hours=1`
- Returns: totalEvents, failedEvents, successRate, avgResponseTime, uniqueIPs, topEndpoints

### Frontend Flow
1. Load page → Fetch initial health data
2. Display metrics and status
3. If autoRefresh enabled → Check every 30 seconds
4. Update history graph with new data
5. Show recommendations if degraded

## Performance Thresholds

| Metric | Healthy | Degraded | Unhealthy |
|--------|---------|----------|-----------|
| Response Time | < 100ms | 100-5000ms | > 5000ms |
| Success Rate | ≥ 99% | 95-99% | < 95% |
| Error Rate | ≤ 1% | 1-5% | > 5% |
| API Status | UP | Slow | DOWN |

## Local Testing

### Prerequisites
- Backend running at `http://localhost:3000`
- Admin authentication active
- Audit metrics endpoint functional

### Test Steps
1. Navigate to `/admin/health`
2. Observe initial health check
3. Click "Check Now" to manually refresh
4. Enable "Auto-refresh" to see continuous updates
5. View performance history graph
6. Check recommendations if status is degraded

### Expected Behavior
- Initial load shows current health status
- Metrics update when manually refreshed
- Auto-refresh updates every 30 seconds
- History graph adds new data points
- Status indicators reflect current state

## Browser Console Debugging

Health checks log detailed information:
```javascript
🏥 Checking system health from: http://localhost:3000/api/audit/metrics?hours=1
🏥 Health Status: {
  timestamp: "2026-01-27T...",
  responseTime: 45,
  status: "healthy",
  apiHealth: "up",
  statusCode: 200
}
```

## Responsive Design
- **Mobile** - Single column, stacked cards
- **Tablet** - 2-column grid
- **Desktop** - 4-column grid for stats, full-width charts

## Accessibility Features
- High contrast dark theme
- Clear status indicators
- Readable font sizes
- Semantic HTML
- ARIA labels on interactive elements

## Future Enhancements
- [ ] Configurable refresh intervals
- [ ] Custom time ranges for health checks
- [ ] Alerts/notifications for status changes
- [ ] Health history export (CSV/PDF)
- [ ] Threshold configuration
- [ ] Multiple environment monitoring
- [ ] Integration with external monitoring tools
- [ ] Detailed performance analytics

## Troubleshooting

### Health Check Fails
1. Verify backend is running
2. Check authentication token
3. Review browser console for error details
4. Check network tab for response body

### Inaccurate Metrics
1. Ensure audit logging is active
2. Check database connectivity
3. Verify API endpoints are being called
4. Review backend logs

### Slow Updates
1. Check network latency
2. Review backend response times
3. Verify database performance
4. Check browser resource usage

## Files
- **Frontend**: `/src/app/admin/health/page.js`
- **Sidebar Link**: `/src/app/admin/components/AdminSidebar.js`
- **Context**: Uses `AdminContext` and `AuthContext` for state management
- **Hooks**: Uses `useAdminRoute` for admin protection
