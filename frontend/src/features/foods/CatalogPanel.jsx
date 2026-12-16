import React from 'react';
import { Check, CirclePlus, Plus } from 'lucide-react';

export default function CatalogPanel({ foodCount, onAddEntry, onAddFood }) {
  return (
    <aside className="catalog-card panel">
      <div className="catalog-heading">
        <div>
          <div className="eyebrow">КАТАЛОГ</div>
          <h2>Продукты</h2>
        </div>
        <button className="icon-button" aria-label="Добавить еду в дневник" title="Добавить еду в дневник" onClick={onAddEntry}><Plus size={18} /></button>
      </div>
      <div className="catalog-summary">В каталоге {foodCount} продуктов. Нажми «+», чтобы найти продукт и добавить его в дневник.</div>
      <button className="add-product-link" onClick={onAddFood}><CirclePlus size={16} /> Добавить свой продукт</button>
      <div className="catalog-note"><Check size={14} /> КБЖУ указаны на 100 г продукта</div>
    </aside>
  );
}
