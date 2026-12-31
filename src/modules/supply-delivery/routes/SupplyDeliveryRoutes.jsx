import { Routes, Route, Navigate } from 'react-router-dom'
import SupplyDashboard from '../pages/SupplyDashboard'
import ProductsList from '../pages/ProductsList'
import ProductForm from '../pages/ProductForm'
import ProductCategories from '../pages/ProductCategories'
import ProductPriceHistory from '../pages/ProductPriceHistory'
import CustomersList from '../pages/CustomersList'
import CustomerForm from '../pages/CustomerForm'
import CustomerDetail from '../pages/CustomerDetail'
import SupplierDirectory from '../pages/SupplierDirectory'
import ExternalSupplierForm from '../pages/ExternalSupplierForm'
import ExternalSupplierDetail from '../pages/ExternalSupplierDetail'
import QuotationsList from '../pages/QuotationsList'
import QuotationForm from '../pages/QuotationForm'
import QuotationDetail from '../pages/QuotationDetail'
import OrdersList from '../pages/OrdersList'
import OrderDetail from '../pages/OrderDetail'
import SupplierEnquiries from '../pages/SupplierEnquiries'
import CreateSupplierEnquiry from '../pages/CreateSupplierEnquiry'
import EnquiryDetail from '../pages/EnquiryDetail'
import AddSupplierQuote from '../pages/AddSupplierQuote'
import SupplierOrders from '../pages/SupplierOrders'
import SupplierOrderDetail from '../pages/SupplierOrderDetail'
import Fulfilment from '../pages/Fulfilment'
import Deliveries from '../pages/Deliveries'
import CreateDelivery from '../pages/CreateDelivery'
import DeliveryDetail from '../pages/DeliveryDetail'
import Invoices from '../pages/Invoices'
import InvoiceDetail from '../pages/InvoiceDetail'
import GenerateInvoice from '../pages/GenerateInvoice'
import Reports from '../pages/Reports'
import AuditLog from '../pages/AuditLog'

export default function SupplyDeliveryRoutes() {
  return (
    <Routes>
      <Route index element={<SupplyDashboard />} />

      {/* Product Catalogue */}
      <Route path="products" element={<ProductsList />} />
      <Route path="products/new" element={<ProductForm mode="create" />} />
      <Route path="products/:id/edit" element={<ProductForm mode="edit" />} />
      <Route path="products/:id/history" element={<ProductPriceHistory />} />
      <Route path="product-categories" element={<ProductCategories />} />

      {/* Customers */}
      <Route path="customers" element={<CustomersList />} />
      <Route path="customers/new" element={<CustomerForm mode="create" />} />
      <Route path="customers/:id/edit" element={<CustomerForm mode="edit" />} />
      <Route path="customers/:id" element={<CustomerDetail />} />

      {/* Suppliers */}
      <Route path="suppliers" element={<SupplierDirectory />} />
      <Route path="suppliers/new" element={<ExternalSupplierForm mode="create" />} />
      <Route path="suppliers/:id/edit" element={<ExternalSupplierForm mode="edit" />} />
      <Route path="suppliers/:id" element={<ExternalSupplierDetail />} />

      {/* Quotations */}
      <Route path="quotations" element={<QuotationsList />} />
      <Route path="quotations/new" element={<QuotationForm mode="create" />} />
      <Route path="quotations/:id/edit" element={<QuotationForm mode="edit" />} />
      <Route path="quotations/:id" element={<QuotationDetail />} />

      {/* Orders */}
      <Route path="orders" element={<OrdersList />} />
      <Route path="orders/:id" element={<OrderDetail />} />

      {/* Supplier Enquiries (Phase 6) */}
      <Route path="enquiries" element={<SupplierEnquiries />} />
      <Route path="enquiries/new" element={<CreateSupplierEnquiry />} />
      <Route path="enquiries/:id" element={<EnquiryDetail />} />
      <Route path="enquiries/:id/quotes/new" element={<AddSupplierQuote />} />

      {/* Supplier Orders (Phase 6) */}
      <Route path="supplier-orders" element={<SupplierOrders />} />
      <Route path="supplier-orders/:id" element={<SupplierOrderDetail />} />

      {/* Fulfilment & Partial Approvals (Phase 7) */}
      <Route path="fulfilment" element={<Fulfilment initialTab="overview" />} />
      <Route path="partial-approvals" element={<Fulfilment initialTab="approvals" />} />

      {/* Deliveries (Phase 8) */}
      <Route path="deliveries" element={<Deliveries />} />
      <Route path="deliveries/new" element={<CreateDelivery />} />
      <Route path="deliveries/:id" element={<DeliveryDetail />} />

      {/* Invoices (Phase 9) */}
      <Route path="invoices" element={<Invoices />} />
      <Route path="invoices/new" element={<GenerateInvoice />} />
      <Route path="invoices/:id" element={<InvoiceDetail />} />

      {/* Reports & Audit (Phase 10) */}
      <Route path="reports" element={<Reports />} />
      <Route path="audit" element={<AuditLog />} />

      <Route path="*" element={<Navigate to="/supply-delivery" replace />} />
    </Routes>
  )
}
