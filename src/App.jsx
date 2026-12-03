import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import About from './pages/About'
import Circle from './pages/Circle'
import SizeGuide from './pages/SizeGuide'
import Shipping from './pages/Shipping'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="about" element={<About />} />
        <Route path="circle" element={<Circle />} />
        <Route path="size-guide" element={<SizeGuide />} />
        <Route path="shipping" element={<Shipping />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="checkout/confirmation" element={<Confirmation />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
