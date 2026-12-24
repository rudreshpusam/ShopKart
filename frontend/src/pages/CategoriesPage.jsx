import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCategories } from '../redux/slices/categorySlice'
import Loader from '../components/Common/Loader'
import { EmptyState, PageHeader } from '../components/ui'
import CategoryIcon from '../components/ui/CategoryIcon'
import { FiArrowUpRight, FiGrid } from 'react-icons/fi'

const CategoriesPage = () => {
  const dispatch = useDispatch()
  const { categories, loading } = useSelector((state) => state.categories)

  useEffect(() => {
    if (!categories?.length) dispatch(fetchCategories())
  }, [dispatch, categories?.length])

  const parents = (categories || []).filter((c) => !c.parentId)
  const childrenOf = (id) => (categories || []).filter((c) => c.parentId === id)

  if (loading && !parents.length) return <Loader />

  return (
    <div className="container py-8 sm:py-12">
      <PageHeader title="All categories" subtitle="Pick a department, or jump straight to what you need." />
      {parents.length === 0 ? <EmptyState icon={<FiGrid />} title="No categories yet" /> : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {parents.map((cat) => (
              <article key={cat.id} className="card group relative p-5 transition duration-300 hover:shadow-lift sm:p-6">
                <div className="flex items-start justify-between">
                  <CategoryIcon name={cat.name} className="h-24 w-24 rounded-2xl" />
                  <FiArrowUpRight size={20} className="text-ink-400 transition group-hover:text-brand-600" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-lg font-bold">
                  <Link to={`/products?category=${cat.id}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-['']">{cat.name}</Link>
                </h2>
                {cat.description && <p className="mt-1 text-sm text-ink-500">{cat.description}</p>}
                {childrenOf(cat.id).length > 0 && (
                  <div className="relative z-10 mt-4 flex flex-wrap gap-2">
                    {childrenOf(cat.id).map((sub) => <Link key={sub.id} to={`/products?category=${sub.id}`} className="chip">{sub.name}</Link>)}
                  </div>
                )}
              </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default CategoriesPage
