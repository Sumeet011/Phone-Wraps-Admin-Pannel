import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import api from '../utils/api';
import API_ENDPOINTS from '../config/api';

const FILTER_FIELDS = [
  { value: 'type', label: 'Product type' },
  { value: 'category', label: 'Product category' },
  { value: 'material', label: 'Material' },
  { value: 'finish', label: 'Finish' },
  { value: 'design.type', label: 'Design type' },
  { value: 'price', label: 'Price' },
];

const createGroup = () => ({
  name: '',
  field: 'category',
  options: [],
});

const ProductFilters = ({ token }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadFilters = async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.PRODUCT_FILTERS.GET);
      if (!response.success) {
        throw new Error(response.message || 'Failed to load product filters');
      }
      setGroups(response.data.groups || []);
    } catch (error) {
      console.error('Error loading product filters:', error);
      toast.error('Failed to load product filters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilters();
  }, []);

  const updateGroup = (index, field, value) => {
    setGroups(current => current.map((group, groupIndex) =>
      groupIndex === index ? { ...group, [field]: value } : group
    ));
  };

  const updateOption = (groupIndex, optionIndex, value) => {
    setGroups(current => current.map((group, index) => {
      if (index !== groupIndex) return group;
      return {
        ...group,
        options: group.options.map((option, currentOptionIndex) =>
          currentOptionIndex === optionIndex ? value : option
        ),
      };
    }));
  };

  const addOption = (groupIndex) => {
    setGroups(current => current.map((group, index) =>
      index === groupIndex ? { ...group, options: [...group.options, ''] } : group
    ));
  };

  const removeOption = (groupIndex, optionIndex) => {
    setGroups(current => current.map((group, index) =>
      index === groupIndex
        ? { ...group, options: group.options.filter((_, currentIndex) => currentIndex !== optionIndex) }
        : group
    ));
  };

  const handleSave = async () => {
    const cleanGroups = groups.map(({ name, field, options }) => ({
      name: name.trim(),
      field,
      options: options.map(option => option.trim()),
    }));

    if (cleanGroups.some(group => !group.name || group.options.some(option => !option))) {
      toast.error('Enter a name for every filter and a value for every option');
      return;
    }

    const names = cleanGroups.map(group => group.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      toast.error('Filter names must be unique');
      return;
    }

    for (const group of cleanGroups) {
      const normalizedOptions = group.options.map(option => option.toLowerCase());
      if (new Set(normalizedOptions).size !== normalizedOptions.length) {
        toast.error(`Options in "${group.name}" must be unique`);
        return;
      }
    }

    try {
      setSaving(true);
      const response = await api.put(
        API_ENDPOINTS.PRODUCT_FILTERS.UPDATE,
        { groups: cleanGroups },
        { token }
      );
      if (response.success) {
        setGroups(response.data.groups || []);
        toast.success('Product filters saved');
      }
    } catch (error) {
      console.error('Error saving product filters:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className='p-6'>Loading product filters...</div>;

  return (
    <div className='max-w-5xl'>
      <div className='flex flex-wrap justify-between items-center gap-4 mb-6'>
        <div>
          <h1 className='text-2xl font-semibold'>Product Filters</h1>
          <p className='text-sm text-gray-500 mt-1'>
            Manage the filter groups and options shown on the storefront. Each option matches an existing product field; product records are not changed.
          </p>
        </div>
        <button
          type='button'
          onClick={handleSave}
          disabled={saving}
          className='bg-black text-white px-5 py-2 rounded disabled:bg-gray-400'
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className='space-y-5'>
        {groups.map((group, groupIndex) => (
          <section key={group._id || groupIndex} className='bg-white border rounded-lg p-5'>
            <div className='grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end'>
              <label className='text-sm font-medium'>
                Filter name
                <input
                  value={group.name}
                  onChange={event => updateGroup(groupIndex, 'name', event.target.value)}
                  className='mt-1 w-full border rounded px-3 py-2'
                  placeholder='e.g. Material'
                />
              </label>
              <label className='text-sm font-medium'>
                Product field to match
                <select
                  value={group.field}
                  onChange={event => updateGroup(groupIndex, 'field', event.target.value)}
                  className='mt-1 w-full border rounded px-3 py-2 bg-white'
                >
                  {FILTER_FIELDS.map(field => (
                    <option key={field.value} value={field.value}>{field.label}</option>
                  ))}
                </select>
              </label>
              <button
                type='button'
                onClick={() => setGroups(current => current.filter((_, index) => index !== groupIndex))}
                className='border border-red-300 text-red-600 px-3 py-2 rounded hover:bg-red-50'
              >
                Remove filter
              </button>
            </div>

            <div className='mt-4'>
              <div className='flex justify-between items-center mb-2'>
                <h2 className='font-medium'>Options</h2>
                <button
                  type='button'
                  onClick={() => addOption(groupIndex)}
                  className='text-sm text-blue-700 hover:underline'
                >
                  + Add option
                </button>
              </div>
              <div className='space-y-2'>
                {group.options.map((option, optionIndex) => (
                  <div key={optionIndex} className='flex gap-2'>
                    <input
                      value={option}
                      onChange={event => updateOption(groupIndex, optionIndex, event.target.value)}
                      className='flex-1 border rounded px-3 py-2'
                      placeholder='Filter option'
                    />
                    <button
                      type='button'
                      onClick={() => removeOption(groupIndex, optionIndex)}
                      className='text-red-600 px-3 rounded hover:bg-red-50'
                      aria-label={`Remove ${option || 'filter'} option`}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {group.options.length === 0 && (
                  <p className='text-sm text-gray-500'>No options. Add an option to make this filter visible on the storefront.</p>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      <button
        type='button'
        onClick={() => setGroups(current => [...current, createGroup()])}
        className='mt-5 border border-gray-400 px-4 py-2 rounded hover:bg-gray-100'
      >
        + Add filter group
      </button>
    </div>
  );
};

ProductFilters.propTypes = {
  token: PropTypes.string.isRequired,
};

export default ProductFilters;
