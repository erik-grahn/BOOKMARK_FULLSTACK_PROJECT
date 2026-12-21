import { it, describe, expect } from 'vitest';
import { toggleSortOrder } from '../public/js/utils';

describe('toggleSortOrder', () => {
  it('should toggle the sorting order from asc to desc', () => {
    const sortOrder = 'asc';

    const updatedSortOrder = toggleSortOrder(sortOrder);

    expect(updatedSortOrder).toBe('desc');
  });

  it('should toggle the sorting order from desc to asc', () => {
    const sortOrder = 'desc';

    const updatedSortOrder = toggleSortOrder(sortOrder);

    expect(updatedSortOrder).toBe('asc');
  });

  it('should default to asc when sortOrder is an empty string', () => {
    const sortOrder = '';

    const updatedSortOrder = toggleSortOrder(sortOrder);

    expect(updatedSortOrder).toBe('asc');
  });

  it('should default to asc when sortOrder is not asc or desc', () => {
    const sortOrder = 'hello';

    const updatedSortOrder = toggleSortOrder(sortOrder);

    expect(updatedSortOrder).toBe('asc');
  });
  it('should default to asc when no argument is provided', () => {
    const updatedSortOrder = toggleSortOrder();

    expect(updatedSortOrder).toBe('asc');
  });
});
