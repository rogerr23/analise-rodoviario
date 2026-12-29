"""Confere a regra que separa mudança de oscilação (D16)."""

import pytest

from app.services.destaque import passa_da_oscilacao


@pytest.mark.parametrize("antes, agora, mudou", [
    (564, 588, False),
    (5754, 6104, True),
    (17, 30, False),
    (148, 192, True),
])
def test_so_destaca_o_que_passa_da_oscilacao(antes, agora, mudou):
    assert passa_da_oscilacao(antes, agora) is mudou
