import React from 'react';

const GrievanceReportTemplate = React.forwardRef(({ grievance }, ref) => {
  if (!grievance) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const getShortDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  const isResolved = grievance.status === 'Resolved' || grievance.status === 'Closed';
  const isRejected = grievance.status === 'Rejected';

  return (
    <div style={{ position: 'absolute', top: -9999, left: -9999 }}>
      <div 
        ref={ref}
        style={{ 
          width: '210mm', 
          minHeight: '297mm', 
          backgroundColor: '#fff', 
          color: '#1e293b', 
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '20mm',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column'
        }}
        className="print-container"
      >
        {/* Header */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'auto 1fr auto', 
          alignItems: 'center', 
          borderBottom: '2px solid #e2e8f0', 
          paddingBottom: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
             <img 
               src="/logo.png" 
               alt="BIT Logo" 
               style={{ 
                 height: '80px', 
                 width: 'auto', 
                 objectFit: 'contain'
               }} 
             />
          </div>
          <div style={{ textAlign: 'center' }}>
            {/* Space for central content if needed, currently empty to keep header clean */}
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '900', 
              color: '#1e3a8a', 
              margin: 0, 
              textTransform: 'uppercase',
              letterSpacing: '0.02em'
            }}>STUDENT GRIEVANCE REPORT</h2>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', fontWeight: 'bold' }}>
              Official Document • Bannari Amman Institute of Technology
            </div>
          </div>
        </div>

        {/* GRIEVANCE DETAILS */}
        <div style={{ backgroundColor: '#f8fafc', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#334155', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Grievance Details</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <tbody>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', width: '30%', backgroundColor: '#fff', color: '#475569' }}>Grievance ID</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>{grievance.id}</td></tr>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', backgroundColor: '#fff', color: '#475569' }}>Student Name</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>{grievance.User?.name || 'Authorized User'}</td></tr>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', backgroundColor: '#fff', color: '#475569' }}>Department</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>Engineering</td></tr>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', backgroundColor: '#fff', color: '#475569' }}>Category</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>{grievance.category}</td></tr>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', backgroundColor: '#fff', color: '#475569' }}>Grievance Status</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>{grievance.status}</td></tr>
              <tr><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', fontWeight: '700', backgroundColor: '#fff', color: '#475569' }}>Submitted On</td><td style={{ padding: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '500' }}>{getShortDate(grievance.createdAt)}</td></tr>
            </tbody>
          </table>
        </div>

        {/* GRIEVANCE DESCRIPTION */}
        <div style={{ marginBottom: '2rem' }}>
           <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#334155', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Grievance Description</h3>
           <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '0.5rem', fontSize: '0.875rem', minHeight: '80px', whiteSpace: 'pre-wrap', fontWeight: '500', color: '#1e293b' }}>
             {grievance.description}
           </div>
        </div>

        {/* PROCESS HISTORY */}
        <div style={{ marginBottom: '2rem' }}>
           <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#334155', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Process History</h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                    <b style={{ color: '#1e293b' }}>Grievance Created</b>
                 </div>
                 <span style={{ color: '#475569', fontWeight: '500' }}>{formatDate(grievance.createdAt)}</span>
              </div>
              {grievance.status !== 'Pending' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '5px', top: '-15px', bottom: '15px', width: '2px', backgroundColor: '#e2e8f0' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1 }}>
                       <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                       <b style={{ color: '#1e293b' }}>Assigned to Committee</b>
                    </div>
                    <span style={{ color: '#475569', fontWeight: '500' }}>{getShortDate(grievance.updatedAt || new Date(new Date(grievance.createdAt).getTime() + 86400000))}</span>
                  </div>
              )}
              {isRejected && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '5px', top: '-15px', bottom: '15px', width: '2px', backgroundColor: '#e2e8f0' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1 }}>
                       <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                       <b style={{ color: '#1e293b' }}>Rejected</b>
                    </div>
                    <span style={{ color: '#475569', fontWeight: '500' }}>{getShortDate(grievance.updatedAt)}</span>
                  </div>
              )}
              {isResolved && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '5px', top: '-15px', bottom: '15px', width: '2px', backgroundColor: '#e2e8f0' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1 }}>
                       <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                       <b style={{ color: '#1e293b' }}>Closed</b>
                    </div>
                    <span style={{ color: '#475569', fontWeight: '500' }}>{getShortDate(grievance.updatedAt)}</span>
                  </div>
              )}
           </div>
        </div>

        {/* FINAL RESOLUTION */}
        {grievance.solution && (
           <div style={{ marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#334155', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Final Resolution</h3>
              <div style={{ backgroundColor: '#ecfdf5', border: '1px solid #10b981', padding: '1.25rem', borderRadius: '0.5rem', fontSize: '0.875rem', minHeight: '60px', color: '#064e3b', fontWeight: '600', whiteSpace: 'pre-wrap' }}>
                {grievance.solution}
              </div>
           </div>
        )}

        {/* SIGNATURE AREA (Flexible spacing to push to bottom if needed, but keeping simple here) */}
        <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
           <p style={{ fontSize: '0.875rem', fontWeight: '800', marginBottom: '1.5rem', color: '#334155' }}>Verified By : Institute Committee</p>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#1e293b' }}>
              <div>Signature : ______________________</div>
              <div>Seal : ______________________</div>
           </div>
        </div>

        {/* FOOTER */}
        <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '3rem', paddingTop: '1.5rem', paddingBottom: '20mm', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>
           <span>Generated by Student Grievance Portal System</span>
           <span>Report ID : G-{grievance.id}</span>
        </div>
      </div>
    </div>
  );
});

export default GrievanceReportTemplate;
