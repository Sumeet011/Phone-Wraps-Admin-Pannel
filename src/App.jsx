import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Routes, Route } from 'react-router-dom'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders'
import OrderDetails from './pages/OrderDetails'
import Coupons from './pages/Coupons'
import BlogsRich from './pages/BlogsRich'
import DesignAssets from './pages/DesignAssets'
import SiteSettings from './pages/SiteSettings'
import CollectionTooltips from './pages/CollectionTooltips'
import PhoneBrands from './pages/PhoneBrands'
import SuggestedProducts from './pages/SuggestedProducts'
import FeaturedHomeProducts from './pages/FeaturedHomeProducts'
import Testimonials from './pages/Testimonials'
import ProductDetailSection from './pages/ProductDetailSection'
import ProductFilters from './pages/ProductFilters'
import Users from './pages/Users'
import Login from './components/Login'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { getBackendUrl } from './config/api'
import { CURRENCY, STORAGE_KEYS } from './utils/constants'

// Export for backward compatibility
export const backendUrl = getBackendUrl()
export const currency = CURRENCY


const App = () => {

  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEYS.TOKEN) || '');

  useEffect(() => {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, token)
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN)
    }
  }, [token])

  return (
    <div className='bg-gray-50 min-h-screen'>
      <ToastContainer />
      {token === ""
        ? <Login setToken={setToken} />
        : <>
          <Navbar setToken={setToken} />
          <hr />
          <div className='flex w-full'>
            <Sidebar />
            <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
              <Routes>
                <Route path='/add' element={<Add token={token} />} />
                <Route path='/list' element={<List token={token} />} />
                <Route path='/orders' element={<Orders token={token} />} />
                <Route path='/orders/:orderId' element={<OrderDetails token={token} />} />
                <Route path='/coupons' element={<Coupons token={token} />} />
                <Route path='/blogs' element={<BlogsRich token={token} />} />
                <Route path='/design-assets' element={<DesignAssets token={token} />} />
                <Route path='/site-settings' element={<SiteSettings token={token} />} />
                <Route path='/collection-tooltips' element={<CollectionTooltips token={token} />} />
                <Route path='/phone-brands' element={<PhoneBrands token={token} />} />
                <Route path='/suggested-products' element={<SuggestedProducts token={token} />} />
                <Route path='/featured-home-products' element={<FeaturedHomeProducts token={token} />} />
                <Route path='/testimonials' element={<Testimonials token={token} />} />
                <Route path='/product-detail-section' element={<ProductDetailSection token={token} />} />
                <Route path='/product-filters' element={<ProductFilters token={token} />} />
                <Route path='/users' element={<Users token={token} />} />
              </Routes>
            </div>
          </div>
        </>
      }
    </div>
  )
}

export default App
