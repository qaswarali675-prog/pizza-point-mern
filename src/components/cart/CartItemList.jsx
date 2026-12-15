import CartItem from './CartItem';

const CartItemList = ({ items, onUpdateQuantity, onRemove, onEdit, compact = false }) => {
  if (items.length === 0) return null;

  return (
    <div className={`space-y-3 ${compact ? '' : 'space-y-4'}`}>
      {items.map((item) => (
        <CartItem
          key={item.cartItemId}
          item={item}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
          onEdit={onEdit}
          compact={compact}
        />
      ))}
    </div>
  );
};

export default CartItemList;
