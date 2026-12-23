import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCategories } from '../redux/slices/categorySlice'
import Loader from '../components/Common/Loader'

const CategoriesPage = () => {
  const dispatch = useDispatch()
  const { categories, loading } = useSelector((state) => state.categories)

  useEffect(() => {
    if (!categories?.length) dispatch(fetchCategories())
  }, [dispatch, categories?.length])

  const parents = (categories || []).filter((c) => !c.parentId)
  const childrenOf = (id) => (categories || []).filter((c) => c.parentId === id)

  if (loading && !parents.length) return <div className="container mx-auto px-4 py-8"><Loader /></div>

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6">All Categories</h2>
      {parents.length === 0 ? <p className="text-gray-500">No categories yet.</p> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {parents.map((cat) => (
            <div key={cat.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <Link to={`/products?category=${cat.id}`} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                {cat.imageUrl
                  ? <img src={cat.imageUrl} alt={cat.name} className="w-16 h-16 rounded-full object-cover" />
                  : <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-2xl">🛍️</div>}
                <div>
                  <h3 className="font-bold text-lg">{cat.name}</h3>
                  {cat.description && <p className="text-sm text-gray-500 line-clamp-2">{cat.description}</p>}
                </div>
              </Link>
              {childrenOf(cat.id).length > 0 && (
                <div className="border-t px-4 py-3 flex flex-wrap gap-2">
                  {childrenOf(cat.id).map((sub) => (
                    <Link key={sub.id} to={`/products?category=${sub.id}`}
                      className="text-sm px-3 py-1 rounded-full bg-gray-100 hover:bg-blue-100 hover:text-blue-700">{sub.name}</Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CategoriesPage
