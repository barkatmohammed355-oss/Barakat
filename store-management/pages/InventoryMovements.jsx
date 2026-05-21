import React from 'react';

function InventoryMovements({ data }) {
  // حساب الحركات المخزنية
  const calculateInventoryMovements = () => {
    const movements = {};

    // إضافة الرصيد الافتتاحي
    data.openingBalance.forEach(item => {
      if (!movements[item.productCode]) {
        movements[item.productCode] = {
          productCode: item.productCode,
          productName: item.productName,
          productType: item.productType,
          description: item.description,
          unit: item.unit,
          openingQuantity: parseFloat(item.quantity) || 0,
          receipts: 0,
          returns: 0,
          disbursements: 0,
        };
      }
    });

    // إضافة الواردات
    data.receipts.forEach(item => {
      if (movements[item.productCode]) {
        movements[item.productCode].receipts += parseFloat(item.quantity) || 0;
      }
    });

    // إضافة الصرفيات
    data.disbursements.forEach(item => {
      if (movements[item.productCode]) {
        movements[item.productCode].disbursements += parseFloat(item.quantity) || 0;
      }
    });

    // إضافة المرتجعات
    data.returns.forEach(item => {
      if (movements[item.productCode]) {
        movements[item.productCode].returns += parseFloat(item.quantity) || 0;
      }
    });

    return Object.values(movements);
  };

  const movements = calculateInventoryMovements();

  // حساب الإجماليات
  const totals = {
    totalOpeningQuantity: 0,
    totalReceipts: 0,
    totalReturns: 0,
    totalDisbursements: 0,
    totalBalance: 0,
    totalValue: 0
  };

  movements.forEach(item => {
    const balance = item.openingQuantity + item.receipts + item.returns - item.disbursements;
    totals.totalOpeningQuantity += item.openingQuantity;
    totals.totalReceipts += item.receipts;
    totals.totalReturns += item.returns;
    totals.totalDisbursements += item.disbursements;
    totals.totalBalance += balance;

    // حساب القيمة من بيانات الرصيد الافتتاحي
    const openingItem = data.openingBalance.find(b => b.productCode === item.productCode);
    if (openingItem && openingItem.unitPrice) {
      totals.totalValue += balance * parseFloat(openingItem.unitPrice);
    }
  });

  return (
    <div className="inventory-movements">
      <h2>📈 الحركات المخزنية</h2>
      <p className="subtitle">تتبع شامل لجميع حركات المخزن والأرصدة الفعلية</p>

      {/* الإحصائيات */}
      <div className="stats-container">
        <div className="stat-card">
          <h3>الرصيد الافتتاحي</h3>
          <div className="value">{totals.totalOpeningQuantity.toFixed(0)}</div>
          <div className="unit">وحدة</div>
        </div>
        <div className="stat-card">
          <h3>الواردات</h3>
          <div className="value" style={{ color: '#51cf66' }}>{totals.totalReceipts.toFixed(0)}</div>
          <div className="unit">وحدة</div>
        </div>
        <div className="stat-card">
          <h3>المرتجعات</h3>
          <div className="value" style={{ color: '#74c0fc' }}>{totals.totalReturns.toFixed(0)}</div>
          <div className="unit">وحدة</div>
        </div>
        <div className="stat-card">
          <h3>الصرفيات</h3>
          <div className="value" style={{ color: '#ffa94d' }}>{totals.totalDisbursements.toFixed(0)}</div>
          <div className="unit">وحدة</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #51cf66 0%, #2f9e44 100%)' }}>
          <h3>الرصيد الحالي</h3>
          <div className="value">{totals.totalBalance.toFixed(0)}</div>
          <div className="unit">وحدة</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4c6ef5 0%, #2d6a4f 100%)' }}>
          <h3>إجمالي قيمة المخزن</h3>
          <div className="value">{totals.totalValue.toFixed(0)}</div>
          <div className="unit">د.ع</div>
        </div>
      </div>

      {/* الجدول */}
      <div className="table-container">
        <h3>📊 تفاصيل الحركات</h3>
        {movements.length === 0 ? (
          <p className="empty-message">لا توجد حركات حتى الآن. أضف بيانات الرصيد الافتتاحي! 📝</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>كود المادة</th>
                <th>نوع المادة</th>
                <th>اسم المادة</th>
                <th>الوصف</th>
                <th>الوحدة</th>
                <th>الرصيد الافتتاحي</th>
                <th>الواردات</th>
                <th>المرتجعات</th>
                <th>الصرفيات</th>
                <th>الموجود الفعلي</th>
                <th>القيمة (د.ع)</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((item, index) => {
                const balance = item.openingQuantity + item.receipts + item.returns - item.disbursements;
                const openingItem = data.openingBalance.find(b => b.productCode === item.productCode);
                const value = openingItem && openingItem.unitPrice ? balance * parseFloat(openingItem.unitPrice) : 0;

                return (
                  <tr key={index}>
                    <td>{item.productCode}</td>
                    <td>{item.productType || '-'}</td>
                    <td>{item.productName}</td>
                    <td>{item.description || '-'}</td>
                    <td>{item.unit || '-'}</td>
                    <td>{item.openingQuantity.toFixed(2)}</td>
                    <td style={{ color: '#51cf66' }}>+{item.receipts.toFixed(2)}</td>
                    <td style={{ color: '#74c0fc' }}>+{item.returns.toFixed(2)}</td>
                    <td style={{ color: '#ffa94d' }}>-{item.disbursements.toFixed(2)}</td>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>
                      {balance.toFixed(2)}
                    </td>
                    <td style={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>
                      {value.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                <td colSpan="5">المجموع الكلي</td>
                <td>{totals.totalOpeningQuantity.toFixed(2)}</td>
                <td style={{ color: '#51cf66' }}>+{totals.totalReceipts.toFixed(2)}</td>
                <td style={{ color: '#74c0fc' }}>+{totals.totalReturns.toFixed(2)}</td>
                <td style={{ color: '#ffa94d' }}>-{totals.totalDisbursements.toFixed(2)}</td>
                <td>{totals.totalBalance.toFixed(2)}</td>
                <td>{totals.totalValue.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* تنبيهات المخزون المنخفض */}
      <div className="low-stock-alerts">
        <h3>🔔 تنبيهات المخزون المنخفض</h3>
        {(() => {
          const lowStockItems = movements.filter(item => {
            const openingItem = data.openingBalance.find(b => b.productCode === item.productCode);
            if (openingItem) {
              const balance = item.openingQuantity + item.receipts + item.returns - item.disbursements;
              return balance < parseFloat(openingItem.reorderLevel || 0);
            }
            return false;
          });

          if (lowStockItems.length === 0) {
            return <p className="empty-message">✅ جميع المستويات آمنة - لا توجد تنبيهات</p>;
          }

          return (
            <div>
              {lowStockItems.map((item, index) => {
                const openingItem = data.openingBalance.find(b => b.productCode === item.productCode);
                const balance = item.openingQuantity + item.receipts + item.returns - item.disbursements;

                return (
                  <div key={index} className="alert alert-warning">
                    <strong>⚠️ تنبيه:</strong> المادة "{item.productName}" (الكود: {item.productCode}) وصلت إلى مستوى منخفض!
                    <br />
                    الرصيد الحالي: {balance.toFixed(2)} {item.unit} | مستوى إعادة الطلب: {openingItem?.reorderLevel || '-'} {item.unit}
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

export default InventoryMovements;
