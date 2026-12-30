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

      <Route path="*" element={<Navigate to="/supply-delivery" replace />} />
    </Routes>
  )
}
