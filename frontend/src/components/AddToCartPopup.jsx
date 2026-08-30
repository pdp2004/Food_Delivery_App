import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';
import './AddToCartPopup.css';

const AddToCartPopup = () => {
  const { addedItemPopup, setAddedItemPopup, getTotalCartAmount, cartItems, url } = useContext(StoreContext);
  const navigate = useNavigate();

  // Auto hide popup after 4 seconds
  useEffect(() => {
    if (addedItemPopup) {
      const timer = setTimeout(() => {
        setAddedItemPopup(null);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [addedItemPopup, setAddedItemPopup]);

  if (!addedItemPopup) return null;

  const totalItemsCount = Object.values(cartItems).reduce(
    (acc, count) => acc + Number(count || 0),
    0
  );

  const handleViewCart = () => {
    setAddedItemPopup(null);
    navigate('/cart');
  };

  const handleClose = () => {
    setAddedItemPopup(null);
  };

  const imageSrc = addedItemPopup.image
    ? addedItemPopup.image.startsWith('http')
      ? addedItemPopup.image
      : `${url}/images/${addedItemPopup.image}`
    : null;

  return (
    <div className="add-to-cart-popup-overlay">
      <div className="add-to-cart-popup-card">
        {/* Header */}
        <div className="popup-header">
          <div className="popup-title">
            <span className="success-badge">
              <i className="fas fa-check-circle"></i>
            </span>
            <span>Added to Cart!</span>
          </div>
          <button
            type="button"
            className="popup-close-btn"
            onClick={handleClose}
            aria-label="Close popup"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Item Info */}
        <div className="popup-body">
          <div className="popup-item-img-wrap">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={addedItemPopup.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) {
                    e.target.nextSibling.style.display = 'flex';
                  }
                }}
              />
            ) : null}
            <div
              className="popup-img-placeholder"
              style={{ display: imageSrc ? 'none' : 'flex' }}
            >
              <i className="fas fa-utensils"></i>
            </div>
          </div>

          <div className="popup-item-details">
            <h4 className="popup-item-name">{addedItemPopup.name}</h4>
            <p className="popup-item-price">
              ${Number(addedItemPopup.price || 0).toFixed(2)}
            </p>
            {addedItemPopup.description && (
              <p className="popup-item-desc">{addedItemPopup.description}</p>
            )}
          </div>
        </div>

        {/* Footer & Actions */}
        <div className="popup-footer">
          <div className="popup-cart-summary">
            <span>Cart Total ({totalItemsCount} items):</span>
            <strong className="summary-price">${getTotalCartAmount().toFixed(2)}</strong>
          </div>

          <div className="popup-actions">
            <button
              type="button"
              className="btn-continue-shopping"
              onClick={handleClose}
            >
              Continue Shopping
            </button>
            <button
              type="button"
              className="btn-view-cart"
              onClick={handleViewCart}
            >
              <i className="fas fa-shopping-bag"></i> View Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddToCartPopup;
