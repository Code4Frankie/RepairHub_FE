import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useToast } from '../lib/ToastContext.jsx';
import Shell from '../components/Shell.jsx';
import VerificationDocuments from '../components/VerificationDocuments.jsx';
import { Field, Input } from '../components/Field.jsx';
import { Ticket, Chip, SectionTitle, SkeletonCards, EmptyState } from '../components/ui.jsx';

const STATUS_INFO = {
  PENDING: { icon: '⏳', title: 'Waiting for approval', text: 'An admin is reviewing your profile. You can start quoting on requests as soon as you are approved.', cls: '' },
  APPROVED: { icon: '✅', title: 'You are verified', text: 'You can see matching requests and send quotes.', cls: '' },
  REJECTED: { icon: '⚠️', title: 'Your profile was not approved', text: 'Upload a new document below and your profile goes back for review.', cls: 'bg-alert-bg border-alert' },
};

// The profile may list categories and areas as ids or as { id, name } objects.
const idOf = (x) => (typeof x === 'string' ? x : x?.id);

export default function TechProfile() {
  const location = useLocation();
  const { toast, toastError } = useToast();

  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = none yet
  const [loadError, setLoadError] = useState('');

  const [address, setAddress] = useState('');
  const [catIds, setCatIds] = useState([]);
  const [areaIds, setAreaIds] = useState([]);
  const [brands, setBrands] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.items)).catch(toastError);
    api.get('/service-areas').then(({ data }) => setAreas(data.items)).catch(toastError);
    api.get('/technicians/profile')
      .then(({ data }) => {
        const p = data.profile;
        setProfile(p);
        setAddress(p.workshopAddress || '');
        setCatIds((p.categories || []).map(idOf).filter(Boolean));
        setAreaIds((p.serviceAreas || []).map(idOf).filter(Boolean));
        setBrands((p.brands || []).join(', '));
      })
      .catch((e) => {
        if (e.status === 404) setProfile(null); // no profile yet: show the setup form
        else { setLoadError(e.message); setProfile(null); }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (list, setList, id) => setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  async function save(e) {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    if (!catIds.length) { setFormError('Choose at least one category.'); return; }
    if (!areaIds.length) { setFormError('Choose at least one area you serve.'); return; }

    const body = {
      workshopAddress: address.trim(),
      categoryIds: catIds,
      serviceAreaIds: areaIds,
      brands: brands.split(',').map((b) => b.trim()).filter(Boolean),
    };

    setSaving(true);
    try {
      const { data } = profile
        ? await api.patch('/technicians/profile', body)
        : await api.post('/technicians/profile', body);
      setProfile(data.profile);
      toast(profile ? 'Profile updated' : 'Profile created. It is now waiting for approval.', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const map = {};
        err.errors.forEach((fe) => { map[fe.field] = fe.message; });
        setFieldErrors(map);
      }
      setFormError(err.message || 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  }

  const info = profile ? STATUS_INFO[profile.verificationStatus] : null;

  return (
    <Shell title="Business profile" back activePath={location.pathname}>
      {profile === undefined && <SkeletonCards n={2} />}
      {loadError && <EmptyState icon="⚠️" text={loadError} />}

      {profile !== undefined && !loadError && (
        <>
          {info && (
            <Ticket noPerf className={info.cls}>
              <div className="font-semibold text-ink text-sm">{info.icon} {info.title}</div>
              <div className="text-ink-mute text-[13px] mt-0.5">{info.text}</div>
              {profile.verificationStatus === 'REJECTED' && profile.rejectionReason && (
                <div className="text-alert text-[13px] mt-1.5">Reason: {profile.rejectionReason}</div>
              )}
              {profile.verificationStatus === 'APPROVED' && (
                <Link to="/tech" className="btn-primary btn-sm inline-flex mt-2.5">Go to my inbox</Link>
              )}
            </Ticket>
          )}

          {!profile && (
            <p className="text-ink-mute text-[13px] mb-3.5">
              Tell customers what you repair and where you work. An admin will review your profile before you can send quotes.
            </p>
          )}

          {profile && profile.verificationStatus !== 'APPROVED' && (
            <VerificationDocuments profile={profile} onProfile={setProfile} />
          )}

          <form onSubmit={save}>
            <SectionTitle>{profile ? 'Your details' : 'Set up your profile'}</SectionTitle>
            <Field label="Workshop address" htmlFor="addr" error={fieldErrors.workshopAddress}>
              <Input id="addr" required maxLength={300} placeholder="12 Allen Avenue, Ikeja" value={address} onChange={(e) => setAddress(e.target.value)} />
            </Field>

            <Field label="What do you repair?" error={fieldErrors.categoryIds}>
              <div className="flex gap-2 flex-wrap">
                {categories.map((c) => (
                  <Chip key={c.id} type="button" selected={catIds.includes(c.id)} onClick={() => toggle(catIds, setCatIds, c.id)}>{c.name}</Chip>
                ))}
              </div>
            </Field>

            <Field label="Areas you serve" error={fieldErrors.serviceAreaIds}>
              <div className="flex gap-2 flex-wrap">
                {areas.map((a) => (
                  <Chip key={a.id} type="button" selected={areaIds.includes(a.id)} onClick={() => toggle(areaIds, setAreaIds, a.id)}>{a.name}</Chip>
                ))}
              </div>
            </Field>

            <Field label={<>Brands you work on <span className="text-ink-mute font-normal">(optional)</span></>} htmlFor="brands" hint="Separate with commas, for example Apple, Samsung, LG." error={fieldErrors.brands}>
              <Input id="brands" placeholder="Apple, Samsung" value={brands} onChange={(e) => setBrands(e.target.value)} />
            </Field>

            {formError && <div className="field-error mb-2.5">{formError}</div>}
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : profile ? 'Save changes' : 'Submit for approval'}
            </button>
          </form>
        </>
      )}
    </Shell>
  );
}
