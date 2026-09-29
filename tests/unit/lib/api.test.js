import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiCall } from '@/lib/api';

describe('apiCall (Arrange, Act, Assert)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    Storage.prototype.getItem = vi.fn();
    import.meta.env.VITE_API_URL = 'http://localhost:3000/api';
  });

  it('should include Authorization header if token exists', async () => {
    // Arrange
    const mockResponse = { data: 'success' };
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });
    vi.mocked(localStorage.getItem).mockReturnValue('fake-token');

    // Act
    const result = await apiCall('/test');

    // Assert
    expect(localStorage.getItem).toHaveBeenCalledWith('token');
    expect(fetch).toHaveBeenCalledWith('http://localhost:3000/api/test', expect.objectContaining({
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer fake-token'
      }
    }));
    expect(result).toEqual(mockResponse);
  });
});
