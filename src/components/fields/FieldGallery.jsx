import { useState } from "react";
export default function FieldGallery({ field }) {
  const images = [
    field.main_image_url,
    ...(field.field_images || []).map((image) => image.image_url),
  ].filter(Boolean);
  const [active, setActive] = useState(0);
  if (!images.length)
    return <div className="aspect-video rounded-3xl bg-emerald-950" />;
  return (
    <div>
      <img
        src={images[active]}
        alt={field.name}
        className="aspect-[16/9] w-full rounded-3xl object-cover"
      />
      <div className="mt-3 grid grid-cols-5 gap-3">
        {images.slice(0, 5).map((image, index) => (
          <button
            key={image}
            onClick={() => setActive(index)}
            className={`overflow-hidden rounded-xl border-2 ${active === index ? "border-lime-500" : "border-transparent"}`}
          >
            <img
              src={image}
              alt=""
              className="aspect-video w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
