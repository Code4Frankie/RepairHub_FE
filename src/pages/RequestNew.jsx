import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import { SERVICE_MODES } from '../lib/format.js';
import Shell from '../components/Shell.jsx';
import PhotoPicker from '../components/PhotoPicker.jsx';
import { Field, Input, Select, Textarea } from '../components/Field.jsx';

export default function RequestNew() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast, toastError } = useToast();
  const [searchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    categoryId: searchParams.get('categoryId') || '',
    serviceAreaId: '',
    deviceBrand: '',
    deviceModel: '',
    description: '',
    serviceMode: SERVICE_MODES[0].val,
    preferredTime: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.items)).catch(toastError);
    api.get('/service-areas').then(({ data }) => setAreas(data.items)).catch(toastError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setLoading(true);

    const body = {
      categoryId: form.categoryId,
      serviceAreaId: form.serviceAreaId,
      deviceBrand: form.deviceBrand.trim(),
      deviceModel: form.deviceModel.trim(),
      description: form.description.trim(),
      serviceMode: form.serviceMode,
    };
    if (photos.length) body.mediaIds = photos.map((p) => p.id);
    if (form.preferredTime) body.preferredTime = new Date(form.preferredTime).toISOString();

    try {
      const { data } = await api.post('/requests', body);
      toast('Repair request submitted', 'success');
      navigate(`/request-sent/${data.request.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const map = {};
        err.errors.forEach((fe) => { map[fe.field] = fe.message; });
        setFieldErrors(map);
      }
      setFormError(err.message || 'Could not submit request');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell title="New repair request" back activePath={location.pathname}>
      <form onSubmit={handleSubmit}>
        <Field label="What needs repair?" htmlFor="cat" error={fieldErrors.categoryId}>
          <Select id="cat" required value={form.categoryId} onChange={set('categoryId')}>
            <option value="">Select a category…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>

        <Field label="Your area" htmlFor="area" error={fieldErrors.serviceAreaId}>
          <Select id="area" required value={form.serviceAreaId} onChange={set('serviceAreaId')}>
            <option value="">Select your area…</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.name}{a.city ? `, ${a.city}` : ''}</option>)}
          </Select>
        </Field>

        <Field label="Brand (e.g. Apple, Samsung, LG)" htmlFor="brand" error={fieldErrors.deviceBrand}>
          <Input id="brand" required maxLength={100} placeholder="Apple" value={form.deviceBrand} onChange={set('deviceBrand')} />
        </Field>

        <Field label="Model" htmlFor="model" error={fieldErrors.deviceModel}>
          <Input id="model" required maxLength={100} placeholder="iPhone 12" value={form.deviceModel} onChange={set('deviceModel')} />
        </Field>

        <Field
          label="Describe the problem" htmlFor="problem"
          hint="At least 10 characters. The more detail, the more accurate the quotes."
          error={fieldErrors.description}
        >
          <Textarea id="problem" required minLength={10} maxLength={2000}
            placeholder="Cracked screen, still powers on and boots normally…"
            value={form.description} onChange={set('description')} />
        </Field>

        <Field label="How will the device reach the technician?" htmlFor="mode" error={fieldErrors.serviceMode}>
          <Select id="mode" value={form.serviceMode} onChange={set('serviceMode')}>
            {SERVICE_MODES.map((m) => <option key={m.val} value={m.val}>{m.label}</option>)}
          </Select>
        </Field>

        <Field label={<>Preferred time <span className="text-ink-mute font-normal">(optional)</span></>} htmlFor="when" error={fieldErrors.preferredTime}>
          <Input id="when" type="datetime-local" value={form.preferredTime} onChange={set('preferredTime')} />
        </Field>

        <PhotoPicker photos={photos} onChange={setPhotos} label="Photos of the problem" />

        {formError && <div className="field-error mb-2.5">{formError}</div>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Submitting…' : 'Submit request'}
        </button>
      </form>
    </Shell>
  );
}
