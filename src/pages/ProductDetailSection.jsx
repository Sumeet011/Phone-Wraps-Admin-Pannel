import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import API_ENDPOINTS from '../config/api';

const ProductDetailSection = ({ token }) => {
  const [items, setItems] = useState([]);
  const [files, setFiles] = useState({});
  const [previews, setPreviews] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(API_ENDPOINTS.PRODUCT_DETAIL_SECTION.GET)
      .then((response) => {
        if (response.success) setItems(response.data.items || []);
      })
      .catch(() => toast.error('Failed to load product detail section'))
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (index, field, value) => {
    setItems((current) => current.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item
    ));
  };

  const handleFileChange = (index, file) => {
    if (!file) return;
    setFiles((current) => ({ ...current, [index]: file }));
    setPreviews((current) => ({ ...current, [index]: URL.createObjectURL(file) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('items', JSON.stringify(items));
      Object.entries(files).forEach(([index, file]) => formData.append(`image${index}`, file));
      const response = await api.put(API_ENDPOINTS.PRODUCT_DETAIL_SECTION.UPDATE, formData, { token, isMultipart: true });
      if (response.success) {
        setItems(response.data.items);
        setFiles({});
        setPreviews({});
        toast.success('Product detail section saved');
      }
    } catch (error) {
      console.error('Error saving product detail section:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className='p-6'>Loading section...</div>;

  return (
    <form onSubmit={handleSubmit} className='max-w-5xl'>
      <div className='flex justify-between items-center mb-6'>
        <div>
          <h1 className='text-2xl font-semibold'>Product Detail Section</h1>
          <p className='text-sm text-gray-500 mt-1'>Edit the section shown below products on the specific product page.</p>
        </div>
        <button disabled={saving} className='bg-black text-white px-5 py-2 rounded disabled:bg-gray-400'>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        {items.map((item, index) => (
          <div key={index} className='bg-white border rounded-lg p-4'>
            <p className='font-medium mb-3'>Block {index + 1} · {item.type === 'text' ? 'Text' : 'Image'}</p>
            {item.type === 'text' ? (
              <>
                <label className='block text-sm mb-1'>Heading</label>
                <input value={item.title || ''} onChange={(event) => updateItem(index, 'title', event.target.value)} className='w-full border rounded px-3 py-2 mb-3' />
                <label className='block text-sm mb-1'>Description</label>
                <textarea value={item.description || ''} onChange={(event) => updateItem(index, 'description', event.target.value)} rows={4} className='w-full border rounded px-3 py-2' />
              </>
            ) : (
              <>
                <img src={previews[index] || item.image} alt={`Section block ${index + 1}`} className='w-full h-48 object-cover rounded mb-3' />
                <input type='file' accept='image/*' onChange={(event) => handleFileChange(index, event.target.files?.[0])} className='w-full text-sm' />
                <p className='text-xs text-gray-500 mt-2'>Choose a new image to replace the current one.</p>
              </>
            )}
          </div>
        ))}
      </div>
    </form>
  );
};

export default ProductDetailSection;
